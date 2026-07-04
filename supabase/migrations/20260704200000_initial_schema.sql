-- Tiempo de Calidad — initial schema with RLS

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade unique,
  name text not null default '',
  interests text[] not null default '{}',
  custom_interests text not null default '',
  goals text[] not null default '{}',
  context_preference text not null default 'mixto'
    check (context_preference in ('casa', 'afuera', 'mixto')),
  typical_block_duration integer not null default 60
    check (typical_block_duration in (30, 60, 120, 180)),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.completed_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  suggestion_id text not null,
  title text not null,
  category text not null
    check (category in ('productividad', 'aprendizaje', 'fisico', 'creativo', 'descanso', 'social')),
  duration_minutes integer not null check (duration_minutes > 0),
  completed_at timestamptz not null default now(),
  feedback text check (feedback in ('me_gusto', 'demasiado_facil', 'quiero_mas'))
);

create index if not exists completed_activities_user_completed_idx
  on public.completed_activities (user_id, completed_at desc);

create table if not exists public.saved_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  suggestion_id text not null,
  suggestion_data jsonb not null,
  saved_at timestamptz not null default now(),
  unique (user_id, suggestion_id)
);

alter table public.profiles enable row level security;
alter table public.completed_activities enable row level security;
alter table public.saved_suggestions enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "activities_select_own"
  on public.completed_activities for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "activities_insert_own"
  on public.completed_activities for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "activities_update_own"
  on public.completed_activities for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saved_select_own"
  on public.saved_suggestions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_insert_own"
  on public.saved_suggestions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_delete_own"
  on public.saved_suggestions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.completed_activities to authenticated;
grant select, insert, delete on public.saved_suggestions to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
