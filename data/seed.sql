-- ============================================================
-- DrinkUp — Supabase schema + seed (Phase 1 + Phase 2 multiplayer)
-- Run this ENTIRE file in the Supabase SQL editor.
-- Safe to re-run (uses "if not exists" / "on conflict").
-- ============================================================

create extension if not exists "pgcrypto";

-- ========== ENUMS ==========
do $$ begin
  create type question_type as enum
    ('trivia', 'dare', 'vote', 'hot_seat', 'most_likely', 'would_you_rather');
exception when duplicate_object then null; end $$;

do $$ begin
  create type difficulty as enum ('easy', 'medium', 'hard');
exception when duplicate_object then null; end $$;

do $$ begin
  create type room_status as enum ('lobby', 'playing', 'finished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type round_status as enum ('waiting', 'active', 'revealed');
exception when duplicate_object then null; end $$;

-- ========== PHASE 1: content tables ==========
create table if not exists packs (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  description     text,
  price_cents     int not null default 0,
  emoji           text,
  question_count  int not null default 0,
  is_free         boolean not null default true,
  created_at      timestamptz not null default now()
);

create table if not exists categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  emoji       text,
  color       text,
  is_premium  boolean not null default false
);

create table if not exists questions (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid references categories(id) on delete cascade,
  text            text not null,
  type            question_type not null,
  options         jsonb,
  difficulty      difficulty not null default 'medium',
  drink_penalty   int not null default 1,
  pack_id         uuid references packs(id) on delete set null,
  is_free         boolean not null default true,
  created_at      timestamptz not null default now()
);

create table if not exists game_sessions (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  player_names    text[] not null,
  rounds_played   int not null default 0,
  mode            text not null default 'single_device'
);

-- ========== PHASE 2: multiplayer tables ==========
create table if not exists rooms (
  id                    uuid primary key default gen_random_uuid(),
  code                  text unique not null,
  host_device_id        text not null,
  status                room_status not null default 'lobby',
  settings              jsonb not null default '{}'::jsonb,
  current_question_id   text,
  current_question      jsonb,
  current_round         int not null default 0,
  current_round_status  round_status not null default 'waiting',
  current_round_started_at timestamptz,
  total_rounds          int not null default 15,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists rooms_code_idx on rooms(code);

create table if not exists room_players (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references rooms(id) on delete cascade,
  device_id     text not null,
  name          text not null,
  avatar        text not null,
  score         int not null default 0,
  drinks        int not null default 0,
  dares         int not null default 0,
  is_host       boolean not null default false,
  is_connected  boolean not null default true,
  joined_at     timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  unique (room_id, device_id)
);

create index if not exists room_players_room_idx on room_players(room_id);

create table if not exists round_answers (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references rooms(id) on delete cascade,
  round_number  int not null,
  player_id     uuid not null references room_players(id) on delete cascade,
  question_id   text not null,
  answer        jsonb not null,
  is_correct    boolean,
  response_ms   int,
  answered_at   timestamptz not null default now(),
  unique (room_id, round_number, player_id)
);

create index if not exists round_answers_room_round_idx
  on round_answers(room_id, round_number);

-- ========== TOUCH updated_at ==========
create or replace function touch_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists rooms_touch on rooms;
create trigger rooms_touch before update on rooms
  for each row execute function touch_updated_at();

-- ========== RLS (permissive for party app — code is the password) ==========
alter table categories enable row level security;
alter table questions enable row level security;
alter table packs enable row level security;
alter table game_sessions enable row level security;
alter table rooms enable row level security;
alter table room_players enable row level security;
alter table round_answers enable row level security;

do $$ begin
  create policy "pub read categories" on categories for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub read questions" on questions for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub read packs" on packs for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub insert session" on game_sessions for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub read session" on game_sessions for select using (true);
exception when duplicate_object then null; end $$;

-- Rooms: anyone can read / insert / update (the code is the access control).
do $$ begin
  create policy "pub read rooms" on rooms for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub insert rooms" on rooms for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub update rooms" on rooms for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub delete rooms" on rooms for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "pub read players" on room_players for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub insert players" on room_players for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub update players" on room_players for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub delete players" on room_players for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "pub read answers" on round_answers for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub insert answers" on round_answers for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub update answers" on round_answers for update using (true);
exception when duplicate_object then null; end $$;

-- ========== Enable Realtime ==========
-- Add the multiplayer tables to the supabase_realtime publication so clients
-- receive Postgres change events. (Supabase creates the publication by default.)
do $$
declare
  tbl text;
begin
  foreach tbl in array array['rooms', 'room_players', 'round_answers']
  loop
    begin
      execute format('alter publication supabase_realtime add table %I', tbl);
    exception when duplicate_object then null;
             when others then null;
    end;
  end loop;
end $$;

-- ========== SEED: categories ==========
insert into categories (slug, name, emoji, color, is_premium) values
  ('general',  'General Knowledge', '🧠', 'blue',   false),
  ('spicy',    'Spicy',             '🌶️', 'pink',   false),
  ('pop',      'Pop Culture',       '🎬', 'purple', false),
  ('sports',   'Sports',            '🏆', 'gold',   false),
  ('dare',     'Dare or Drink',     '🎭', 'green',  false),
  ('wyr',      'Would You Rather',  '🤔', 'blue',   false),
  ('lebanese', 'Lebanese Edition',  '🇱🇧', 'gold',   true)
on conflict (slug) do nothing;

insert into packs (name, description, price_cents, emoji, is_free) values
  ('Core Party Pack',   'The free starter — 150+ questions across 6 categories.', 0,   '🎉', true),
  ('Lebanese Edition',  'Beirut nights: Lebanese & Arabic culture.',              399, '🇱🇧', false),
  ('Spicy+ Pack',       'Edgier questions for wilder nights.',                    399, '🔥', false)
on conflict do nothing;

-- ========== HOUSEKEEPING FUNCTION ==========
-- Delete rooms that haven't been updated in 24h to keep the DB tidy.
-- Schedule via Supabase cron if desired.
create or replace function cleanup_stale_rooms() returns int as $$
declare deleted int;
begin
  delete from rooms where updated_at < now() - interval '24 hours'
  returning 1 into deleted;
  return coalesce(deleted, 0);
end;
$$ language plpgsql;

-- NOTE: questions are seeded from TypeScript in Phase 1/2 (data/questions.ts).
-- The `questions` table is scaffolded for a future migration from the TS bank.
