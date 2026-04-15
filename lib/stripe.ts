import Stripe from "stripe";
import { PACKS, type PackSlug } from "@/data/packs";

let _client: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (_client) return _client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  _client = new Stripe(key, {
    apiVersion: "2024-09-30.acacia" as any,
    typescript: true,
  });
  return _client;
}

export function hasStripe(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

// Resolve a price id from env by slug, e.g. "spicy_af" -> STRIPE_PRICE_SPICY_AF
export function priceIdFor(slug: PackSlug): string | null {
  const pack = PACKS.find((p) => p.slug === slug);
  if (!pack || !pack.stripePriceEnvKey) return null;
  return process.env[pack.stripePriceEnvKey] ?? null;
}
