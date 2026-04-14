"use client";

import { CATEGORIES } from "@/data/categories";
import type { CategoryId } from "@/types/game";
import { cn } from "@/lib/utils";

interface Props {
  category: CategoryId;
  className?: string;
}

const colorClass = {
  pink: "bg-neon-pink/15 text-neon-pink border-neon-pink/40",
  blue: "bg-neon-blue/15 text-neon-blue border-neon-blue/40",
  green: "bg-neon-green/15 text-neon-green border-neon-green/40",
  gold: "bg-neon-gold/15 text-neon-gold border-neon-gold/40",
  purple: "bg-neon-purple/15 text-neon-purple border-neon-purple/40",
};

export function CategoryBadge({ category, className }: Props) {
  const cat = CATEGORIES.find((c) => c.id === category);
  if (!cat) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur",
        "text-xs font-display uppercase tracking-wider",
        colorClass[cat.color],
        className
      )}
    >
      <span>{cat.emoji}</span>
      <span>{cat.name}</span>
    </span>
  );
}
