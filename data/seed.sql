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

-- ============================================================
-- PHASE 3: monetization (auth-backed profiles, packs, purchases)
-- ============================================================

do $$ begin
  create type subscription_tier as enum ('free', 'party_pass');
exception when duplicate_object then null; end $$;

-- packs in this schema are the SKUs we sell. `slug` joins them to the TS
-- manifest in data/packs.ts so a single source of truth stays in code.
alter table packs
  add column if not exists slug text,
  add column if not exists stripe_price_id text,
  add column if not exists is_subscription boolean not null default false,
  add column if not exists sort_order int not null default 100;

create unique index if not exists packs_slug_idx on packs(slug);

create table if not exists user_profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               text,
  display_name        text,
  avatar              text,
  purchased_packs     text[] not null default '{}',
  subscription_tier   subscription_tier not null default 'free',
  subscription_ends_at timestamptz,
  stripe_customer_id  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists purchases (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users(id) on delete set null,
  pack_slug          text not null,
  amount_cents       int not null,
  currency           text not null default 'usd',
  stripe_session_id  text unique,
  stripe_customer_id text,
  kind               text not null default 'one_time', -- 'one_time' | 'subscription'
  status             text not null default 'completed',
  created_at         timestamptz not null default now()
);

create index if not exists purchases_user_idx on purchases(user_id);

create table if not exists custom_packs (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  emoji       text default '✨',
  description text,
  is_public   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists custom_questions (
  id             uuid primary key default gen_random_uuid(),
  pack_id        uuid not null references custom_packs(id) on delete cascade,
  owner_id       uuid not null references auth.users(id) on delete cascade,
  text           text not null,
  type           question_type not null,
  options        jsonb,
  difficulty     difficulty not null default 'medium',
  drink_penalty  int not null default 1,
  created_at     timestamptz not null default now()
);

create index if not exists custom_questions_pack_idx on custom_questions(pack_id);

-- touch triggers
drop trigger if exists user_profiles_touch on user_profiles;
create trigger user_profiles_touch before update on user_profiles
  for each row execute function touch_updated_at();

drop trigger if exists custom_packs_touch on custom_packs;
create trigger custom_packs_touch before update on custom_packs
  for each row execute function touch_updated_at();

-- auto-create profile on signup
create or replace function handle_new_user() returns trigger as $$
begin
  insert into public.user_profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- RLS
alter table user_profiles enable row level security;
alter table purchases enable row level security;
alter table custom_packs enable row level security;
alter table custom_questions enable row level security;

do $$ begin
  create policy "read own profile" on user_profiles
    for select using (auth.uid() = id);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "read public profiles limited" on user_profiles
    for select using (true);  -- public read of display_name/avatar is fine for leaderboards
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "update own profile" on user_profiles
    for update using (auth.uid() = id);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "insert own profile" on user_profiles
    for insert with check (auth.uid() = id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "read own purchases" on purchases
    for select using (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

-- custom packs / questions: owners manage, public can read if is_public
do $$ begin
  create policy "owner manages custom packs" on custom_packs
    for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "read public custom packs" on custom_packs
    for select using (is_public);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "owner manages custom questions" on custom_questions
    for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "read public custom questions" on custom_questions
    for select using (
      exists (select 1 from custom_packs p where p.id = pack_id and p.is_public)
    );
exception when duplicate_object then null; end $$;

-- ============================================================
-- PHASE 4: social / recaps / achievements / analytics
-- ============================================================

create table if not exists game_recaps (
  id                uuid primary key default gen_random_uuid(),
  short_id          text unique not null,    -- short url-friendly id
  mode              text not null default 'single_device', -- 'single_device' | 'multiplayer'
  room_code         text,                    -- populated for multiplayer
  host_user_id      uuid references auth.users(id) on delete set null,
  players           jsonb not null,          -- [{name, avatar, score, drinks, dares}]
  rounds_played     int not null default 0,
  packs             text[] not null default '{}',
  mvp_name          text,
  drunkest_name     text,
  created_at        timestamptz not null default now()
);

create index if not exists game_recaps_created_idx on game_recaps(created_at desc);

create table if not exists achievements_unlocked (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete cascade,
  device_id    text,
  slug         text not null,
  unlocked_at  timestamptz not null default now(),
  unique (user_id, slug),
  unique (device_id, slug)
);

create index if not exists ach_user_idx on achievements_unlocked(user_id);
create index if not exists ach_device_idx on achievements_unlocked(device_id);

create table if not exists analytics_events (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,        -- 'game_started', 'pack_viewed', 'purchase_completed', etc.
  user_id      uuid references auth.users(id) on delete set null,
  device_id    text,
  props        jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists analytics_events_name_created_idx
  on analytics_events(name, created_at desc);

alter table game_recaps enable row level security;
alter table achievements_unlocked enable row level security;
alter table analytics_events enable row level security;

do $$ begin
  create policy "pub read recaps" on game_recaps for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "pub insert recaps" on game_recaps for insert with check (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "pub insert achievements" on achievements_unlocked for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "read own or device achievements" on achievements_unlocked
    for select using (true);  -- public read is fine for flexing; tighten if needed
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "pub insert events" on analytics_events for insert with check (true);
exception when duplicate_object then null; end $$;
-- No public read policy on analytics_events — admin reads via service role.

-- ============================================================
-- Analytics views (admin dashboard consumes these)
-- ============================================================

create or replace view v_revenue_daily as
select
  date_trunc('day', created_at)::date as day,
  sum(amount_cents) / 100.0 as revenue_usd,
  count(*) as purchases
from purchases
where status = 'completed'
group by 1 order by 1 desc;

create or replace view v_games_daily as
select
  date_trunc('day', created_at)::date as day,
  count(*) as games,
  sum(rounds_played) as rounds
from game_recaps
group by 1 order by 1 desc;

create or replace view v_pack_popularity as
select
  unnest(packs) as pack_slug,
  count(*) as game_count
from game_recaps
group by 1 order by 2 desc;

create or replace view v_purchase_by_pack as
select
  pack_slug,
  count(*) as purchases,
  sum(amount_cents) / 100.0 as revenue_usd
from purchases
where status = 'completed'
group by 1 order by 3 desc nulls last;

-- SEED: upsert pack catalog
insert into packs (slug, name, description, emoji, price_cents, is_free, is_subscription, sort_order) values
  ('party_classics',  'Party Classics',   'The free starter — 50+ classics to get the night rolling.', '🎉', 0,   true,  false, 10),
  ('spicy_af',        'Spicy AF',         'Edgier, wilder, rated R for rascals.',                        '🌶️', 199, false, false, 20),
  ('sports_fanatics', 'Sports Fanatics',  'From Super Bowls to penalty shoot-outs.',                     '🏆', 199, false, false, 30),
  ('movie_buffs',     'Movie Buffs',      'Blockbusters, cult classics, and one-liners.',               '🎬', 149, false, false, 40),
  ('lebanese_legends','Lebanese Legends', 'Beirut nights, Arabic culture, teta knows best.',             '🇱🇧', 199, false, false, 50),
  ('couples_night',   'Couples Night',    'Spicy questions for date night.',                             '💕', 249, false, false, 60),
  ('never_have_i',    'Never Have I Ever','The classic confession game, 2 glasses deep.',               '🙈', 149, false, false, 70),
  ('tech_nerds',      'Tech Nerds',       'Stack Overflow jokes, keyboard wars, CEO beefs.',             '🤓', 149, false, false, 80),
  ('party_pass',      'Party Pass',       'Monthly: unlock EVERY pack, unlimited players, ad-free.',     '👑', 499, false, true,  0)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  emoji = excluded.emoji,
  price_cents = excluded.price_cents,
  is_free = excluded.is_free,
  is_subscription = excluded.is_subscription,
  sort_order = excluded.sort_order;

