# 🍻 DrinkUp

A bold, neon party drinking game built with Next.js 14. Four phases:

1. **Pass-the-phone** — works offline, no server needed.
2. **Multiplayer rooms** — every player on their own phone, realtime via Supabase.
3. **Pack store + Party Pass** — Stripe-powered monetization, custom pack creator for subscribers.
4. **Social + recaps + admin** — shareable recap cards, achievement toasts, public recap URLs, admin analytics.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- **Single-device mode** works immediately with no env vars (free pack ships inline).
- **Multiplayer + store + auth** require env vars — see the Setup sections below.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** + custom neon theme
- **Framer Motion** for animations
- **Zustand** for local / multiplayer state
- **Supabase** (Postgres + Realtime + Auth)
- **Stripe** (Checkout + webhooks) for one-time + subscription purchases
- **canvas-confetti**, **qrcode.react**, Web Audio synth for sounds

## Setup — Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. SQL editor → run all of [`data/seed.sql`](data/seed.sql). Safe to re-run.
3. Project Settings → API:
   - Copy **URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon/publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Copy **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (NEVER commit; used only by the Stripe webhook on the server)
4. (Optional) Authentication → Providers → enable **Google**. Paste OAuth client id/secret from Google Cloud Console. Email/password is on by default.

## Setup — Stripe

1. In the Stripe dashboard, create one **Product** per paid pack. For each, create a **Price**:
   - One-time pricing: `$1.49` / `$1.99` / `$2.49` depending on the pack.
   - Subscription (Party Pass): `$4.99/month`, billing period monthly.
2. Copy each `price_...` id into `.env.local` under the corresponding key:

   ```
   STRIPE_PRICE_SPICY_AF=price_...
   STRIPE_PRICE_SPORTS_FANATICS=price_...
   STRIPE_PRICE_MOVIE_BUFFS=price_...
   STRIPE_PRICE_LEBANESE_LEGENDS=price_...
   STRIPE_PRICE_COUPLES_NIGHT=price_...
   STRIPE_PRICE_NEVER_HAVE_I=price_...
   STRIPE_PRICE_TECH_NERDS=price_...
   STRIPE_PRICE_PARTY_PASS=price_...   # <-- must be a recurring price
   ```

3. Developers → API keys → copy the **secret** and **publishable** keys into `.env.local`.
4. **Webhook** — DrinkUp needs to hear back from Stripe to credit purchases:
   - Local: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` → copy the `whsec_...` it prints and set `STRIPE_WEBHOOK_SECRET`.
   - Deployed: Dashboard → Developers → Webhooks → add endpoint `https://your-domain/api/webhooks/stripe`. Select events:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
   - Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

## Setup — Google AdSense (optional)

Rewarded ads ship as a stubbed component so the UX flow works without ads. To go live:

1. Apply for Google AdSense / Ad Manager, get approved.
2. Set `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-...`.
3. Replace the stub render inside [`components/ads/RewardedAd.tsx`](components/ads/RewardedAd.tsx) with your AdSense `<ins>` tag or GPT rewarded-ad flow.

Subscribers (Party Pass) never see ads — `isAdFree()` short-circuits the rewarded modal.

## Monetization model

| Tier          | Price          | Includes                                                                 |
| ------------- | -------------- | ------------------------------------------------------------------------ |
| Free          | $0             | Party Classics pack (50+ Qs), single-device & multiplayer, max 6 players |
| One-time pack | $1.49–$2.49    | Keeps the pack forever on your account                                   |
| Party Pass    | $4.99 / month  | Every pack, unlimited players, ad-free, custom pack creator              |

Entitlement rules live in [`lib/entitlements.ts`](lib/entitlements.ts):
`ownsPack(profile, slug)`, `isSubscriber(profile)`, `maxPlayersFor(profile)`, `isAdFree(profile)`, `canCreateCustomPacks(profile)`.

## Project structure (Phase 3 adds)

```
app/
  store/page.tsx             pack grid with 3D tilt cards + preview modal
  store/success/page.tsx     post-checkout landing with confetti
  me/page.tsx                profile: owned packs, subscription status
  create/page.tsx            custom pack creator (Party Pass only)
  api/checkout/route.ts      POST → creates a Stripe Checkout session
  api/webhooks/stripe/route.ts  Stripe → Supabase fulfillment
components/
  auth/AuthModal.tsx         email/password + Google sign-in
  auth/UserChip.tsx          avatar + dropdown in every page header
  store/PackCard.tsx         3D mouse-tilt pack tile
  store/PackPreview.tsx      sample-questions modal (last one blurred for locked)
  store/PackPicker.tsx       compact pack toggle used in setup / host create
  ads/RewardedAd.tsx         AdSense-ready rewarded-ad stub (free users only)
lib/
  auth.ts                    useSession / useProfile hooks + sign in/up/out
  entitlements.ts            ownsPack / isSubscriber / maxPlayersFor helpers
  stripe.ts                  server stripe client + priceIdFor(slug)
  supabaseServer.ts          Route-handler Supabase client bound to cookies
  supabaseAdmin.ts           service-role client (server only)
data/
  packs.ts                   9 packs (1 free, 7 one-time, 1 subscription)
  questions.ts               270+ questions tagged by pack (helpers: t/ml/dare/wyr/nhie)
```

## Testing the full flow locally

1. Sign up (email/password) at `/me` via the header chip.
2. Go to `/store`. Click Buy on any paid pack → Stripe Checkout.
3. Use test card `4242 4242 4242 4242`, any future date, any CVC.
4. Back on `/store/success` → return to `/me` to see the pack appear in **Owned**.
5. Create a room at `/host/create` → the pack is now in the pack picker.
6. Try Party Pass — unlocks *all* packs + the pack picker stops asking you to pay + `/create` becomes available.

### Webhook not firing locally?

Run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` in a second terminal. The printed `whsec_...` must be in `.env.local` and you must restart `npm run dev` after setting it.

## Phase 4 — social + polish

### Recaps & sharing

At the end of every game (single-device or multiplayer), a row is written to `game_recaps` with players, packs, rounds, MVP, drunkest. The host/player sees a **📲 Share Recap** button that:

- Renders a 9:16 [`RecapCard`](components/share/RecapCard.tsx) off-screen.
- Snapshots it with `html2canvas` → PNG.
- Invokes the Web Share API with the image + short URL (`/recap/ABC123`). Falls back to a download + copy-link on desktop browsers.

The public recap page at [`/recap/[id]`](app/recap/%5Bid%5D/page.tsx) is server-rendered with OG + Twitter tags, so links previews correctly in iMessage / WhatsApp / Discord.

### Achievements

Defined in [`lib/achievements.ts`](lib/achievements.ts) — 13 milestones like `first_game`, `games_50`, `correct_200`, `drinks_100`, `spicy_survivor`, `party_pass`. Counters are stored in localStorage (works offline); unlocks are mirrored to Supabase keyed by `device_id` or `user_id`. The [`AchievementToast`](components/achievements/AchievementToast.tsx) queue shows one toast at a time after game end.

### Admin dashboard (`/admin`)

Lives at [`app/admin/page.tsx`](app/admin/page.tsx). Protected by `ADMIN_EMAILS` env var — a comma-separated list of emails. The server-only API route at [`app/api/admin/stats/route.ts`](app/api/admin/stats/route.ts) verifies the signed-in user's email is in that list, then reads from Supabase SQL views defined in the seed:

- `v_revenue_daily` — revenue + purchase count per day
- `v_games_daily` — games + rounds per day
- `v_pack_popularity` — most-played packs
- `v_purchase_by_pack` — revenue by SKU

Charts use inline SVG sparklines (no Recharts dep).

### Final polish

- [`app/error.tsx`](app/error.tsx) — global error boundary with a fun fallback.
- [`app/not-found.tsx`](app/not-found.tsx) — neon 404.
- [`app/loading.tsx`](app/loading.tsx) — route-level loader.
- [`components/ui/Skeleton.tsx`](components/ui/Skeleton.tsx) — shimmer skeleton primitive.
- [`components/tutorial/HowToPlay.tsx`](components/tutorial/HowToPlay.tsx) — 4-step tutorial that auto-shows on first visit, reachable thereafter from the landing footer.
- [`components/layout/PageTransition.tsx`](components/layout/PageTransition.tsx) — 220ms fade + slide between every route.
- Full SEO metadata (title template, keywords, OpenGraph, Twitter cards, `metadataBase`) in [`app/layout.tsx`](app/layout.tsx).

## Drink responsibly

Know your limits. Never drive. 21+ (or local legal age).
