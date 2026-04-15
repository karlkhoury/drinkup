import type { PackSlug } from "@/types/game";
import type { UserProfile } from "./auth";
import { FREE_TIER_MAX_PLAYERS } from "@/data/packs";

// Central entitlement rules. Import from everywhere instead of ad-hoc checks.

export function isSubscriber(profile?: UserProfile | null): boolean {
  if (!profile) return false;
  if (profile.subscription_tier !== "party_pass") return false;
  if (!profile.subscription_ends_at) return true;
  return new Date(profile.subscription_ends_at).getTime() > Date.now();
}

export function ownsPack(profile: UserProfile | null | undefined, slug: PackSlug): boolean {
  if (slug === "party_classics") return true; // free pack always available
  if (!profile) return false;
  if (isSubscriber(profile)) return true;
  return (profile.purchased_packs || []).includes(slug);
}

export function ownedPacks(profile: UserProfile | null | undefined): PackSlug[] {
  const base: PackSlug[] = ["party_classics"];
  if (!profile) return base;
  if (isSubscriber(profile)) {
    // all packs unlocked for subscribers — caller can expand via PACKS.
    return base;
  }
  return [...base, ...((profile.purchased_packs || []) as PackSlug[])];
}

export function maxPlayersFor(profile: UserProfile | null | undefined): number {
  return isSubscriber(profile) ? 50 : FREE_TIER_MAX_PLAYERS;
}

export function isAdFree(profile: UserProfile | null | undefined): boolean {
  return isSubscriber(profile);
}

export function canCreateCustomPacks(profile: UserProfile | null | undefined): boolean {
  return isSubscriber(profile);
}
