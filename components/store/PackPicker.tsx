"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PACKS, formatPrice } from "@/data/packs";
import type { PackSlug } from "@/types/game";
import { useProfile } from "@/lib/auth";
import { ownsPack } from "@/lib/entitlements";
import { cn } from "@/lib/utils";

interface Props {
  selected: PackSlug[];
  onToggle: (slug: PackSlug) => void;
}

// Compact pack picker used in setup / host-create pages.
// Owned packs are selectable. Locked packs link to /store.
export function PackPicker({ selected, onToggle }: Props) {
  const { profile } = useProfile();

  return (
    <div className="grid grid-cols-2 gap-2">
      {PACKS.filter((p) => !p.isSubscription).map((p) => {
        const owned = ownsPack(profile, p.slug);
        const on = selected.includes(p.slug);
        return owned ? (
          <button
            key={p.slug}
            onClick={() => onToggle(p.slug)}
            className={cn(
              "relative text-left p-3 rounded-2xl border transition-all",
              on
                ? "bg-white/10 border-white/40 shadow-glow-purple"
                : "bg-white/[0.02] border-white/10 hover:border-white/25"
            )}
          >
            <div className="text-2xl mb-1">{p.emoji}</div>
            <div className="font-display text-xs uppercase tracking-wider text-white leading-tight">
              {p.name}
            </div>
            {p.isFree && (
              <span className="absolute top-1.5 right-1.5 text-[9px] font-display uppercase bg-neon-green/20 text-neon-green px-1.5 py-0.5 rounded-full border border-neon-green/40">
                FREE
              </span>
            )}
          </button>
        ) : (
          <Link
            key={p.slug}
            href="/store"
            className="relative text-left p-3 rounded-2xl border bg-white/[0.02] border-white/10 hover:border-neon-gold/40 transition-all group"
          >
            <div className="text-2xl mb-1 opacity-60 group-hover:opacity-100">
              {p.emoji}
            </div>
            <div className="font-display text-xs uppercase tracking-wider text-white/60 leading-tight">
              {p.name}
            </div>
            <span className="absolute top-1.5 right-1.5 text-[9px] font-display uppercase bg-neon-gold/20 text-neon-gold px-1.5 py-0.5 rounded-full border border-neon-gold/40 flex items-center gap-1">
              🔒 {formatPrice(p.priceCents)}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
