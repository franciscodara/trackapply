# Prompt de Handoff — Setup Backend (Supabase)

Sou o responsável por implementar a fundação de backend do projeto **Job Application Tracker**, um Kanban para gestão de candidaturas a vagas do LinkedIn.

## Contexto
O produto tem três frentes: um app web (React + TypeScript), uma extensão de navegador (Manifest V3) e um backend em Supabase. Estou começando pela fundação de dados.

## O que preciso implementar

1. **Migrations SQL** para as tabelas descritas em `02-modelo-dados.md`:
   - `profiles` (estende `auth.users`)
   - `stages`
   - `jobs`
   - `applications`
   - `stage_history`
   - `skills` (catálogo compartilhado)
   - `user_skills` (skills do perfil do usuário)
   - `job_skills` (skills exigidas por uma vaga, tageadas manualmente)
   - `contacts` (pessoas envolvidas no processo seletivo de uma candidatura)

2. **Row Level Security (RLS)** em `stages`, `applications`, `stage_history` e `contacts`, restringindo leitura/escrita ao próprio `user_id` (via `auth.uid()`). Em `stage_history`, a policy deve validar a posse via join com `applications`. `jobs` deve ter leitura pública (mesmo dado do LinkedIn, não sensível) mas escrita restrita a uma Edge Function autenticada. Para `skills`: leitura pública, `INSERT` liberado a qualquer usuário autenticado, `UPDATE`/`DELETE` restritos a service role. Para `user_skills`: `auth.uid() = user_id` direto. Para `job_skills`: leitura pública, `INSERT` só permitido se o usuário tiver uma `application` referenciando aquele `job_id`.

3. **Função SQL `match_score(user_id, job_id)`** que calcula o percentual de match entre as skills do usuário e as skills exigidas pela vaga (interseção ÷ total de skills da vaga), retornando `null` quando a vaga ainda não tiver skills tageadas. Ver fórmula completa em `02-modelo-dados.md`.

4. **Trigger/função** que, na criação de um novo usuário (`auth.users` insert), popula automaticamente as 8 colunas padrão em `stages`:
   Vagas, Selecionadas, Aplicadas, Entrevista com RH, Entrevista técnica, Entrevista com cliente, Aprovado, Recusada.

5. **Índices**: `applications(user_id, stage_id)`, `jobs(linkedin_url)` único, `stage_history(application_id, changed_at)`, `user_skills(user_id, skill_id)` único, `job_skills(job_id, skill_id)` único, `contacts(application_id)`, `skills(name)` único.

6. **Edge Function** `capture-job`: recebe dados de vaga extraídos pela extensão (título, empresa, localização, url, descrição), faz upsert em `jobs` (evitando duplicidade por `linkedin_url`), cria a `application` inicial na coluna "Vagas" do usuário autenticado, e registra a entrada em `stage_history` (com `from_stage_id` nulo).

## Restrições importantes
- Nenhuma automação de login ou scraping do LinkedIn faz parte deste projeto — todo dado de vaga chega já capturado pela extensão, a partir da tela que o próprio usuário está vendo.
- RLS não é opcional: toda tabela de dado de usuário precisa ter policy antes de ir para produção.

## Entregável esperado
Arquivos de migration (SQL) organizados, prontos para `supabase db push`, mais o código da Edge Function `capture-job` em TypeScript/Deno.
