-- BLUEPRINT — Monthly Consistency Tracker
-- Supabase PostgreSQL Schema & Row Level Security Policies
-- Run this script in your Supabase Project -> SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.daily_performance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  performance_level text not null check (performance_level in ('great', 'average', 'no_progress')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_performance_user_date_unique unique (user_id, date)
);

create index if not exists daily_performance_user_date_idx
  on public.daily_performance (user_id, date);

create or replace function public.set_daily_performance_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_daily_performance_updated_at on public.daily_performance;
create trigger trg_daily_performance_updated_at
  before update on public.daily_performance
  for each row
  execute function public.set_daily_performance_updated_at();

-- Enable Row Level Security
alter table public.daily_performance enable row level security;

-- Users can read only their own performance records
drop policy if exists "daily_performance_select_own" on public.daily_performance;
create policy "daily_performance_select_own"
  on public.daily_performance
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Users can insert only records owned by themselves
drop policy if exists "daily_performance_insert_own" on public.daily_performance;
create policy "daily_performance_insert_own"
  on public.daily_performance
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Users can update only their own performance records
drop policy if exists "daily_performance_update_own" on public.daily_performance;
create policy "daily_performance_update_own"
  on public.daily_performance
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete only their own performance records
drop policy if exists "daily_performance_delete_own" on public.daily_performance;
create policy "daily_performance_delete_own"
  on public.daily_performance
  for delete
  to authenticated
  using (auth.uid() = user_id);
