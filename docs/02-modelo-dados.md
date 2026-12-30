# Modelo de Dados — Job Application Tracker

> Este documento descreve o schema em nível conceitual. A migration SQL completa (DDL, policies de RLS, triggers) é gerada na fase de implementação, a partir deste documento.

## 1. Entidades principais

### `profiles`
Estende `auth.users` do Supabase com dados de aplicação.

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (FK para `auth.users.id`) | PK |
| `full_name` | text | |
| `plan` | text | `free` \| `pro` — previsto desde já para não exigir migration dolorosa quando billing for implementado |
| `created_at` | timestamptz | |

### `stages`
Colunas do Kanban. Por usuário, para permitir customização de funil sem deploy.

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid (FK `profiles.id`) | dono do funil |
| `name` | text | ex.: "Entrevista Técnica" |
| `order` | int | posição da coluna no board |
| `is_terminal` | bool | marca colunas como "Recusada"/"Aprovado" (fim de funil) |

No onboarding de cada novo usuário, uma rotina cria as 8 colunas padrão descritas na visão de produto — que o usuário pode depois renomear, reordenar ou remover.

### `jobs`
A vaga em si, capturada uma única vez (pode ser referenciada por múltiplas `applications` no futuro, se o mesmo link aparecer novamente).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `job_url` | text | nullable, único — URL canônica multiplataforma (chave de deduplicação/upsert para LinkedIn e Indeed) |
| `linkedin_url` | text | nullable, único — mantido para retrocompatibilidade com extensões v1.0.6 |
| `source` | text | `linkedin` \| `indeed` \| `manual` (NOT NULL, DEFAULT `'linkedin'`) |
| `title` | text | |
| `company_name` | text | |
| `location` | text | |
| `workplace_type` | text | nullable (ex.: Remoto, Híbrido, Presencial) |
| `employment_type` | text | nullable (ex.: Tempo integral, CLT, PJ, Estágio) |
| `posted_time_ago` | text | nullable |
| `applicants_info` | text | nullable |
| `apply_type` | text | nullable (ex.: `easy_apply`, `indeed_apply`, `external`) |
| `apply_url` | text | nullable |
| `salary_info` | text | nullable — faixa salarial quando exibida (comum no Indeed Brasil) |
| `description_raw` | text | texto capturado pela extensão ou informado manualmente |
| `captured_at` | timestamptz | |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

### `applications`
A candidatura de um usuário específico a uma vaga — é esta entidade que se move entre colunas do Kanban.

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid (FK `profiles.id`) | dono da candidatura — chave de isolamento via RLS |
| `job_id` | uuid (FK `jobs.id`) | |
| `stage_id` | uuid (FK `stages.id`) | coluna atual |
| `notes` | text | anotações livres do usuário |
| `applied_at` | timestamptz | nullable — preenchido quando entra em "Aplicada" |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

### `stage_history`
Auditoria de movimentação — base para métricas de funil (tempo médio por etapa, taxa de conversão).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `application_id` | uuid (FK `applications.id`) | |
| `from_stage_id` | uuid nullable | null na primeira entrada |
| `to_stage_id` | uuid | |
| `changed_at` | timestamptz | |

### `skills`
Catálogo normalizado de skills (compartilhado entre todos os usuários — é vocabulário, não dado pessoal).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | único, normalizado (ex.: lowercase, sem acento) |

### `user_skills`
Skills que o usuário cadastra no próprio perfil — base para o cálculo de match.

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid (FK `profiles.id`) | |
| `skill_id` | uuid (FK `skills.id`) | |

Único por `(user_id, skill_id)`.

### `job_skills`
Skills exigidas por uma vaga, marcadas manualmente pelo usuário a partir da descrição capturada (v1 não usa IA/NLP para extrair automaticamente).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `job_id` | uuid (FK `jobs.id`) | |
| `skill_id` | uuid (FK `skills.id`) | |

Único por `(job_id, skill_id)`.

### `contacts`
Pessoas envolvidas no processo seletivo de uma candidatura específica (recrutador, gerente, etc.).

| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid | PK |
| `application_id` | uuid (FK `applications.id`) | |
| `user_id` | uuid (FK `profiles.id`) | denormalizado para simplificar a policy de RLS |
| `name` | text | |
| `role` | text | ex.: "Recrutadora", "Gerente de Engenharia" |
| `email` | text | nullable |
| `phone` | text | nullable |
| `notes` | text | nullable |
| `created_at` | timestamptz | |

## 2. Cálculo de match candidato-vaga

Não é armazenado como coluna (evita dado desatualizado) — é calculado sob demanda via função SQL:

```sql
create or replace function match_score(p_user_id uuid, p_job_id uuid)
returns numeric as $$
  select case
    when count(js.skill_id) = 0 then null
    else round(
      100.0 * count(us.skill_id) / count(js.skill_id), 1
    )
  end
  from job_skills js
  left join user_skills us
    on us.skill_id = js.skill_id and us.user_id = p_user_id
  where js.job_id = p_job_id;
$$ language sql stable;
```

Retorna `null` quando a vaga ainda não tem skills marcadas (evita mostrar "0% de match" para uma vaga não tageada, o que seria enganoso).

## 3. Row Level Security (RLS) — obrigatório desde a primeira migration

Regra geral aplicada a `stages`, `applications`, `stage_history` e `contacts`:

```
USING (auth.uid() = user_id)
```

Para `stage_history`, o `user_id` é resolvido via join com `applications` (a policy verifica que a `application_id` referenciada pertence ao usuário autenticado).

Para `jobs`: como a mesma vaga pode ser capturada por usuários diferentes, a tabela `jobs` pode ser de leitura compartilhada (dado público — é uma vaga do LinkedIn, não um dado sensível), mas a escrita só é permitida via Edge Function autenticada (evita que o client insira dados arbitrários).

Para `skills`: catálogo compartilhado, leitura pública. Escrita (`INSERT`) liberada a qualquer usuário autenticado (permite crescer o catálogo organicamente quando alguém tageia uma skill nova), mas `UPDATE`/`DELETE` restritos a service role — evita que um usuário edite ou apague uma skill usada por outros.

Para `user_skills`: `auth.uid() = user_id` direto — são as skills do próprio perfil.

Para `job_skills`: não há `user_id` na tabela (a tag é sobre a vaga, que é compartilhada). Policy de `INSERT` exige que o usuário autenticado tenha ao menos uma `application` referenciando aquele `job_id` — ou seja, só quem já capturou/aplica para a vaga pode tagear suas skills. Leitura pública (mesma lógica de `jobs`).

Para `contacts`: dado sensível (nomes, e-mails, telefones de terceiros) e exclusivamente do próprio usuário — `auth.uid() = user_id` sem exceção, sem leitura pública.

## 5. Índices recomendados

- `applications(user_id, stage_id)` — consulta mais frequente do Kanban (buscar todos os cards de um usuário, agrupados por coluna).
- `jobs(job_url)` — único, evita duplicar a mesma vaga capturada de qualquer fonte (permite múltiplos `NULL` para vagas manuais).
- `jobs(linkedin_url)` — único (nullable), mantido para retrocompatibilidade com clientes antigos.
- `stage_history(application_id, changed_at)` — para cálculo de tempo em cada etapa.
- `user_skills(user_id, skill_id)` — único, usado no cálculo de match.
- `job_skills(job_id, skill_id)` — único, usado no cálculo de match.
- `contacts(application_id)` — busca de contatos por candidatura.
- `skills(name)` — único, evita duplicar skill com nomes equivalentes (normalizar antes de inserir).

## 6. Diagrama de relacionamento (simplificado)

```
profiles 1───N stages
profiles 1───N applications N───1 jobs
profiles 1───N user_skills N───1 skills
jobs 1───N job_skills N───1 skills
applications 1───N stage_history
applications 1───N contacts
stages 1───N applications (stage_id)
```
