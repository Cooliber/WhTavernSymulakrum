-- Adventure Flow singleton storage and realtime enablement

-- Extensions for UUID generation (Supabase commonly has pgcrypto enabled; ensure it)
create extension if not exists "pgcrypto";

-- Table: adventure_flows
create table if not exists public.adventure_flows (
  id uuid primary key default gen_random_uuid(),
  diagram jsonb not null default '{}'::jsonb,
  version text not null default 'v1',
  updated_at timestamptz not null default now()
);

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at_adventure_flows on public.adventure_flows;

create trigger set_updated_at_adventure_flows
before update on public.adventure_flows
for each row
execute procedure public.set_updated_at();

-- RLS: enable and allow read/write (adjust to your security model later)
alter table public.adventure_flows enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'adventure_flows' and policyname = 'Allow read to all'
  ) then
    create policy "Allow read to all"
      on public.adventure_flows
      for select
      using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'adventure_flows' and policyname = 'Allow upsert to all'
  ) then
    create policy "Allow upsert to all"
      on public.adventure_flows
      for all
      using (true)
      with check (true);
  end if;
end $$;

-- Seed a singleton row if none exists
-- Fixed UUID to have a stable ID across environments
insert into public.adventure_flows (id, diagram, version)
select
  '00000000-0000-0000-0000-000000000000'::uuid,
  jsonb_build_object(
    'title', 'Adventure Flow',
    'description', 'Initial empty adventure flow',
    'nodes', '[]'::jsonb,
    'edges', '[]'::jsonb,
    'metadata', jsonb_build_object('created_at', now(), 'version', 'v1')
  ),
  'v1'
where not exists (select 1 from public.adventure_flows);