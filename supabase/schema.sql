-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  idea text not null,
  category text,
  answers jsonb not null default '[]'::jsonb,
  prompt text not null,
  models jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists prompts_user_created_idx on public.prompts (user_id, created_at desc);

-- Row Level Security: each user can only see and change their own prompts.
alter table public.prompts enable row level security;

drop policy if exists "Users read own prompts" on public.prompts;
create policy "Users read own prompts" on public.prompts
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own prompts" on public.prompts;
create policy "Users insert own prompts" on public.prompts
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own prompts" on public.prompts;
create policy "Users delete own prompts" on public.prompts
  for delete to authenticated using ((select auth.uid()) = user_id);
