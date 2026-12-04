-- ShiftFlow: migration additive. Ne supprime aucune table du catalogue historique.
create extension if not exists pgcrypto;

alter type public.user_role add value if not exists 'SUPER_ADMIN';
alter table public.users add column if not exists must_change_password boolean not null default false;
alter table public.users add column if not exists disabled_at timestamptz;

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(), name text not null, code text unique not null,
  address text, timezone text not null default 'Europe/Paris', active boolean not null default true,
  settings jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), archived_at timestamptz
);
create table if not exists public.user_restaurants (
  user_id uuid not null references public.users(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  is_primary boolean not null default false, active boolean not null default true,
  created_at timestamptz not null default now(), ended_at timestamptz,
  primary key (user_id, restaurant_id)
);
create unique index if not exists user_restaurants_active_unique on public.user_restaurants(user_id, restaurant_id) where active;
create table if not exists public.positions (
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references public.restaurants(id),
  name text not null, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(restaurant_id, name)
);
create table if not exists public.employee_settings (
  user_id uuid primary key references public.users(id) on delete cascade, weekly_hours numeric(5,2) not null default 35,
  contract_type text not null default 'STANDARD', notification_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id), restaurant_id uuid not null references public.restaurants(id),
  availability_date date not null, start_time time not null, end_time time not null, status text not null default 'AVAILABLE', note text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(end_time > start_time)
);
create type public.shift_status as enum ('DRAFT','PUBLISHED','ARCHIVED');
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references public.restaurants(id), employee_id uuid references public.users(id), position_id uuid references public.positions(id),
  shift_date date not null, start_time time not null, end_time time not null, break_minutes integer not null default 0 check(break_minutes >= 0), break_start_time time,
  status public.shift_status not null default 'DRAFT', created_by uuid references public.users(id), updated_by uuid references public.users(id), published_by uuid references public.users(id), published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), archived_at timestamptz, check(end_time > start_time)
);
create table if not exists public.schedule_publications (
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references public.restaurants(id), period_start date not null, period_end date not null,
  published_by uuid not null references public.users(id), shift_count integer not null default 0, employee_count integer not null default 0, created_at timestamptz not null default now(), check(period_end >= period_start)
);
create table if not exists public.shift_change_log (
  id uuid primary key default gen_random_uuid(), shift_id uuid not null references public.shifts(id), actor_id uuid not null references public.users(id), action text not null,
  before_data jsonb, after_data jsonb, created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(), recipient_id uuid not null references public.users(id), restaurant_id uuid references public.restaurants(id), type text not null, title text not null, body text not null,
  resource_type text, resource_id uuid, read_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(), actor_id uuid references public.users(id), restaurant_id uuid references public.restaurants(id), action text not null,
  resource_type text not null, resource_id uuid, before_data jsonb, after_data jsonb, ip_address inet, user_agent text, created_at timestamptz not null default now()
);
create index if not exists shifts_scope_idx on public.shifts(restaurant_id, shift_date, employee_id, status);
create index if not exists availability_scope_idx on public.availability(restaurant_id, user_id, availability_date);
create index if not exists notifications_recipient_idx on public.notifications(recipient_id, read_at, created_at desc);
create index if not exists audit_scope_idx on public.audit_logs(restaurant_id, actor_id, created_at desc);

do $$ declare t text; begin
  foreach t in array array['restaurants','user_restaurants','positions','employee_settings','availability','shifts','schedule_publications','shift_change_log','notifications','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- L'API utilise la clé serveur; ces policies protègent aussi un accès direct futur.
create or replace function public.current_app_user_id() returns uuid language sql stable security definer set search_path=public as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='users' and policyname='users_self_select') then create policy users_self_select on public.users for select using (id = public.current_app_user_id()); end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='notifications' and policyname='notifications_self_select') then create policy notifications_self_select on public.notifications for select using (recipient_id = public.current_app_user_id()); end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='notifications' and policyname='notifications_self_update') then create policy notifications_self_update on public.notifications for update using (recipient_id = public.current_app_user_id()) with check (recipient_id = public.current_app_user_id()); end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='audit_logs' and policyname='audit_no_update') then create policy audit_no_update on public.audit_logs for update using (false); end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='audit_logs' and policyname='audit_no_delete') then create policy audit_no_delete on public.audit_logs for delete using (false); end if;
end $$;
