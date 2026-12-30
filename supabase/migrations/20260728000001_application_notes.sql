-- 1. Create the new table
create table application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. Enable RLS and create policy
alter table application_notes enable row level security;

create policy "Usuários gerenciam suas próprias application_notes"
  on application_notes
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Add updated_at trigger
create trigger handle_updated_at before update on application_notes
  for each row execute procedure moddatetime (updated_at);

-- 4. Data Migration: Migrate existing notes from applications to application_notes
insert into application_notes (application_id, user_id, content, created_at, updated_at)
select id, user_id, notes, now(), now()
from applications
where notes is not null and btrim(notes) <> '';

-- 5. Drop the old notes column from applications
alter table applications drop column notes;
