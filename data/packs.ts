// Pack manifest — single source of truth for all SKUs sold in the store.
// Keep slugs stable: they appear in Stripe metadata, purchases rows,
// user_profiles.purchased_packs, and question.pack references.

export type PackSlug =
  | "party_classics"
  | "spicy_af"
  | "sports_fanatics"
  | "movie_buffs"
  | "lebanese_legends"
  | "couples_night"
  | "never_have_i"
  | "tech_nerds"
  | "party_pass";

export interface Pack {
  slug: PackSlug;
  name: string;
  emoji: string;
  description: string;
  priceCents: number;
  isFree: boolean;
  isSubscription: boolean;
  // Tailwind glow hint for PackCard
  glow: "pink" | "blue" | "green" | "gold" | "purple";
  // Stripe price id — set via env (see .env.example). Keep slug-keyed env var:
  // STRIPE_PRICE_SPICY_AF, STRIPE_PRICE_PARTY_PASS, etc.
  stripePriceEnvKey: string;
  // rough count shown in UI (exact count derived at runtime)
  advertisedCount: number;
}

export const PACKS: Pack[] = [
  {
    slug: "party_classics",
    name: "Party Classics",
    emoji: "🎉",
    description:
      "The free starter. 50+ questions to get the night rolling — trivia, dares, would-you-rathers.",
    priceCents: 0,
    isFree: true,
    isSubscription: false,
    glow: "green",
    stripePriceEnvKey: "",
    advertisedCount: 50,
  },
  {
    slug: "spicy_af",
    name: "Spicy AF",
    emoji: "🌶️",
    description:
      "Edgier 'who's most likely' confessions for wilder nights. Reader discretion — actually.",
    priceCents: 199,
    isFree: false,
    isSubscription: false,
    glow: "pink",
    stripePriceEnvKey: "STRIPE_PRICE_SPICY_AF",
    advertisedCount: 40,
  },
  {
    slug: "sports_fanatics",
    name: "Sports Fanatics",
    emoji: "🏆",
    description:
      "From Super Bowls to penalty shoot-outs. Easy mainstream + tricky deep cuts.",
    priceCents: 199,
    isFree: false,
    isSubscription: false,
    glow: "gold",
    stripePriceEnvKey: "STRIPE_PRICE_SPORTS_FANATICS",
    advertisedCount: 40,
  },
  {
    slug: "movie_buffs",
    name: "Movie Buffs",
    emoji: "🎬",
    description:
      "Blockbusters, cult classics, directors, one-liners, streaming deep cuts.",
    priceCents: 149,
    isFree: false,
    isSubscription: false,
    glow: "purple",
    stripePriceEnvKey: "STRIPE_PRICE_MOVIE_BUFFS",
    advertisedCount: 35,
  },
  {
    slug: "lebanese_legends",
    name: "Lebanese Legends",
    emoji: "🇱🇧",
    description:
      "Beirut nights. Arabic slang, Lebanese icons, teta's kitchen wisdom.",
    priceCents: 199,
    isFree: false,
    isSubscription: false,
    glow: "gold",
    stripePriceEnvKey: "STRIPE_PRICE_LEBANESE_LEGENDS",
    advertisedCount: 30,
  },
  {
    slug: "couples_night",
    name: "Couples Night",
    emoji: "💕",
    description:
      "Date-night dares, spicy would-you-rathers, and confessions only partners should hear.",
    priceCents: 249,
    isFree: false,
    isSubscription: false,
    glow: "pink",
    stripePriceEnvKey: "STRIPE_PRICE_COUPLES_NIGHT",
    advertisedCount: 30,
  },
  {
    slug: "never_have_i",
    name: "Never Have I Ever",
    emoji: "🙈",
    description: "The classic. Two drinks deep, everyone talks.",
    priceCents: 149,
    isFree: false,
    isSubscription: false,
    glow: "blue",
    stripePriceEnvKey: "STRIPE_PRICE_NEVER_HAVE_I",
    advertisedCount: 40,
  },
  {
    slug: "tech_nerds",
    name: "Tech Nerds",
    emoji: "🤓",
    description:
      "Stack Overflow jokes, keyboard wars, CEO beefs, framework drama.",
    priceCents: 149,
    isFree: false,
    isSubscription: false,
    glow: "blue",
    stripePriceEnvKey: "STRIPE_PRICE_TECH_NERDS",
    advertisedCount: 30,
  },
  {
    slug: "party_pass",
    name: "Party Pass",
    emoji: "👑",
    description:
      "Monthly subscription. Unlocks EVERY pack forever, unlimited players per room, ad-free, custom packs.",
    priceCents: 499,
    isFree: false,
    isSubscription: true,
    glow: "gold",
    stripePriceEnvKey: "STRIPE_PRICE_PARTY_PASS",
    advertisedCount: 0, // N/A
  },
];

export function getPack(slug: PackSlug): Pack | undefined {
  return PACKS.find((p) => p.slug === slug);
}

export function formatPrice(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(2)}`;
}

export const FREE_TIER_MAX_PLAYERS = 6;
