---
name: supabase-rls
description: Use esta skill sempre que criar ou alterar uma tabela no Supabase do TrackApply, ou sempre que escrever/revisar uma query que acesse dados de usuário (applications, stages, stage_history, jobs, skills, user_skills, job_skills, contacts). Aciona lógica de Row Level Security e isolamento multiusuário.
---

# Skill: Row Level Security no TrackApply

## Objetivo
Garantir que toda tabela de dado de usuário no Supabase tenha isolamento correto via RLS, já que o TrackApply é multiusuário desde o design (SaaS), e uma falha de RLS expõe dados de um usuário a outro.

## Instruções
1. Toda nova tabela que tenha uma coluna `user_id` (direta ou via join) precisa ter:
   - `ALTER TABLE <tabela> ENABLE ROW LEVEL SECURITY;`
   - Policy de `SELECT`, `INSERT`, `UPDATE`, `DELETE` restringindo a `auth.uid() = user_id` (ou equivalente via join, no caso de `stage_history`, que se relaciona a `applications`).
2. Para tabelas sem `user_id` direto (ex.: `stage_history`), a policy deve validar posse via subquery/join contra a tabela pai (`applications`), nunca confiar em filtro feito só no client.
3. A tabela `jobs` é exceção: leitura pode ser pública (dado do LinkedIn, não sensível), mas escrita restrita a uma Edge Function autenticada — nunca liberar `INSERT`/`UPDATE` direto do client nessa tabela.
4. A tabela `skills` (catálogo compartilhado) permite leitura pública e `INSERT` por qualquer usuário autenticado (crescimento orgânico do catálogo), mas `UPDATE`/`DELETE` são restritos a service role.
5. A tabela `job_skills` permite leitura pública, mas `INSERT` só é permitido se o usuário autenticado tiver uma `application` referenciando aquele `job_id` — validar via subquery, nunca liberar de forma irrestrita.
6. A tabela `contacts` contém dado sensível de terceiros (nomes, e-mails, telefones) — RLS direto por `auth.uid() = user_id`, sem exceção de leitura pública.
4. Sempre que gerar uma migration com RLS, gere também um teste ou instrução de verificação (ex.: query de exemplo tentando acessar dado de outro `user_id`, que deve retornar vazio).
5. Ao revisar uma query existente, verifique se ela depende apenas do filtro RLS do banco — nunca aceite "o filtro já está no client, então tá seguro" como justificativa suficiente.

## Exemplos

**Entrada:** "Cria a tabela `applications`."

**Saída esperada:**
```sql
create table applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  job_id uuid references jobs(id) not null,
  stage_id uuid references stages(id) not null,
  notes text,
  applied_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table applications enable row level security;

create policy "Usuários gerenciam suas próprias applications"
  on applications
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

**Entrada:** "Preciso de uma policy para `stage_history`."

**Saída esperada:** policy que faz join implícito contra `applications` para confirmar que `application_id` pertence ao usuário autenticado, não uma policy direta em `user_id` (que não existe nessa tabela).

## Restrições
- Nunca desabilite RLS "para depurar" sem reabilitar antes de finalizar a tarefa.
- Nunca proponha resolver isolamento de usuário apenas com filtro no client (React/TanStack Query) como solução definitiva — isso é camada de UX, não de segurança.
- Nunca libere escrita direta do client na tabela `jobs`.
