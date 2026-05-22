-- ============================================================
-- Bakra Eid Tracker — Supabase Setup
-- ============================================================
-- Run this once in your Supabase project's SQL Editor
-- (Dashboard → SQL Editor → New Query → paste → Run)
-- ============================================================

-- 1. Create the table that holds tracker state
create table if not exists public.tracker_state (
  board_id text primary key,
  payload jsonb not null default '{"goals":{},"log":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table public.tracker_state enable row level security;

-- 3. Allow anyone with the anon key to read and write
--    (this is the "team collaborator" permission model — anyone with the
--    link can update, but they need the URL+anon-key to find the table)
--    For stricter access, swap these for authenticated-only policies.

drop policy if exists "Anyone can read tracker" on public.tracker_state;
create policy "Anyone can read tracker"
  on public.tracker_state
  for select
  using (true);

drop policy if exists "Anyone can insert tracker" on public.tracker_state;
create policy "Anyone can insert tracker"
  on public.tracker_state
  for insert
  with check (true);

drop policy if exists "Anyone can update tracker" on public.tracker_state;
create policy "Anyone can update tracker"
  on public.tracker_state
  for update
  using (true)
  with check (true);

-- 4. Enable realtime on the table so subscribers get live updates
alter publication supabase_realtime add table public.tracker_state;

-- 5. Seed an empty row for the default board
insert into public.tracker_state (board_id, payload)
values ('mindstorm-bakra-eid-2026', '{"goals":{},"log":[]}'::jsonb)
on conflict (board_id) do nothing;
