-- ================================
-- Memora — Supabase Schema
-- ================================
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ===== DECKS =====
create table public.decks (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  description text,
  card_count  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.decks enable row level security;

create policy "Users can manage their own decks"
  on public.decks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ===== CARDS =====
create table public.cards (
  id           uuid primary key default uuid_generate_v4(),
  deck_id      uuid not null references public.decks(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  front        text not null,
  back         text not null,
  -- SRS fields (SM-2)
  interval     integer not null default 1,      -- days
  ease_factor  float   not null default 2.5,
  repetitions  integer not null default 0,
  next_review  timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.cards enable row level security;

create policy "Users can manage their own cards"
  on public.cards for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ===== AUTO-UPDATE updated_at =====
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger decks_updated_at before update on public.decks
  for each row execute procedure public.handle_updated_at();

create trigger cards_updated_at before update on public.cards
  for each row execute procedure public.handle_updated_at();

-- ===== INDEXES =====
create index idx_decks_user_id on public.decks(user_id);
create index idx_cards_deck_id on public.cards(deck_id);
create index idx_cards_next_review on public.cards(next_review);
create index idx_cards_user_id on public.cards(user_id);
