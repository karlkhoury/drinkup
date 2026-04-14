# 🍻 DrinkUp

A bold, neon-drenched party game built with Next.js 14. Two modes:

1. **Pass-the-phone** (Phase 1) — works offline, no server needed.
2. **Multiplayer rooms** (Phase 2) — every player on their own phone, realtime via Supabase.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- **Single-device mode** works immediately with no env vars (150+ questions ship inline).
- **Multiplayer mode** requires a Supabase project — see below.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** + custom neon theme
- **Framer Motion** for animations
- **Zustand** for local / multiplayer state
- **Supabase** (Postgres + Realtime) for multiplayer
- **canvas-confetti**, **qrcode.react**, Web Audio synth for sounds

## Multiplayer setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and paste/run all of [`data/seed.sql`](data/seed.sql). This creates the tables, enums, RLS policies, and enables realtime.
3. In Project Settings → API, copy your **URL** and **anon key**.
4. Copy `.env.example` → `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Restart `npm run dev`.

### How the flow works

- **Host** goes to `/host/create`, picks categories & rounds, gets a **4-letter room code** (YOLO, BOOM, VIBE, SHOT…) and a QR code.
- **Players** scan the QR or type the code at `/join`. They choose a name + emoji avatar and land in the waiting room.
- The **host's screen is the MC / game show** — questions, live answer feed, reveal button, player strip showing who answered what, power-ups (2× drinks, speed round).
- **Player screens are the controllers** — just the question + answer buttons + their own score/drinks, plus a tiny leaderboard strip.
- **Speed bonus**: fastest correct trivia answer gets up to +10 points bonus on top of the base +10.
- **Power-ups** the host can toggle mid-game: `2× Drinks` doubles the penalty; `Speed Round` gives a 10-second timer and auto-reveals.

### Data flow

- Room state lives in one row of `rooms` — current question, round number, round status. Players subscribe to `rooms` Postgres changes.
- Each answer is a row in `round_answers`, keyed by `(room_id, round_number, player_id)`. Players insert theirs, everyone sees them stream in via realtime.
- Scores/drinks live on `room_players` — host atomically applies deltas on `Reveal`.
- No auth — the room code is the access control. A `device_id` in localStorage keeps the same browser recognized across reloads.

## Project structure

```
app/
  page.tsx                     landing (host / join / pass-the-phone)
  play/setup/page.tsx          single-device setup
  play/game/page.tsx           single-device game loop
  play/results/page.tsx        single-device end screen
  host/create/page.tsx         multiplayer — create a room
  host/[code]/page.tsx         multiplayer — host / MC control panel
  join/page.tsx                multiplayer — enter room code + profile
  play/[code]/page.tsx         multiplayer — player game view
components/
  ui/                          Button, Card, Avatar, Logo, CategoryBadge, BubbleBackground
  game/                        QuestionCard, PlayerSpotlight, ScoreBoard, TriviaOptions, DrinkAnimation
  host/                        RoomCode (QR), PlayerList, SupabaseMissingBanner
lib/
  store.ts                     single-device Zustand store
  mpStore.ts                   multiplayer Zustand store
  realtime.ts                  supabase CRUD + channel subscriptions
  useRoom.ts                   hook: subscribe to room by code, hydrate store
  hostLogic.ts                 host actions: next question, reveal, tallies
  roomCodes.ts                 fun 4-letter code generator
  device.ts                    localStorage device_id + per-room memory
  sounds.ts                    SoundManager (Web Audio synth) + vibrate()
  supabase.ts                  optional client
  utils.ts                     cn(), shuffle(), pick(), AVATARS, randomAvatar()
data/
  categories.ts                7 categories
  questions.ts                 150+ questions (the fun stuff)
  seed.sql                     Supabase schema + seed + realtime
types/
  game.ts                      single-device types
  multiplayer.ts               room / player / round / answer rows
public/
  manifest.json                PWA config
  icons/                       drop 192 / 512 PNGs here
```

## Adding questions

Append to [`data/questions.ts`](data/questions.ts) using the helpers:

```ts
t("general", "Prompt text?", "Correct", ["Wrong1", "Wrong2", "Wrong3"], "medium"),
ml("Who's most likely to X?"),
dare("Do the thing."),
wyr("Option A", "Option B"),
```

Works for both single-device and multiplayer (questions live on the client; the host broadcasts the full question object to the room).

## PWA

[`public/manifest.json`](public/manifest.json) is wired. Drop `icon-192.png` and `icon-512.png` into [`public/icons/`](public/icons/) and mobile Chrome / Safari will offer **Add to Home Screen**.

## Drink responsibly

Know your limits. Never drive. 21+ (or local legal age).
