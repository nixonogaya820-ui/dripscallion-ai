-- DRIPSCALLION AI: cloud chat history table and per-user access rules
-- Run this script once in Supabase Dashboard > SQL Editor.

create table if not exists public.chats (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add any missing fields if this table already existed.
alter table public.chats add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.chats add column if not exists title text not null default 'New chat';
alter table public.chats add column if not exists messages jsonb not null default '[]'::jsonb;
alter table public.chats add column if not exists created_at timestamptz not null default now();
alter table public.chats add column if not exists updated_at timestamptz not null default now();

create unique index if not exists chats_id_unique on public.chats(id);
create index if not exists chats_user_updated_idx on public.chats(user_id, updated_at desc);

alter table public.chats enable row level security;

drop policy if exists "Users can read their own chats" on public.chats;
create policy "Users can read their own chats"
on public.chats for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own chats" on public.chats;
create policy "Users can insert their own chats"
on public.chats for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own chats" on public.chats;
create policy "Users can update their own chats"
on public.chats for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own chats" on public.chats;
create policy "Users can delete their own chats"
on public.chats for delete
to authenticated
using (auth.uid() = user_id);

grant select, insert, update, delete on public.chats to authenticated;
