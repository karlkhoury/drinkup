"use client";

import { motion } from "framer-motion";
import type { Player } from "@/types/game";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface Props {
  players: Player[];
  currentId?: string;
  compact?: boolean;
}

export function ScoreBoard({ players, currentId, compact }: Props) {
  return (
    <div
      className={cn(
        "flex gap-2 overflow-x-auto no-scrollbar py-2 px-1",
        compact ? "flex-row" : "flex-row sm:flex-wrap sm:justify-center"
      )}
    >
      {players.map((p) => {
        const active = p.id === currentId;
        return (
          <motion.div
            key={p.id}
            animate={{ scale: active ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={cn(
              "flex flex-col items-center gap-1 flex-shrink-0 rounded-2xl px-3 py-2",
              "border backdrop-blur-md transition-all",
              active
                ? "border-neon-pink/70 bg-neon-pink/10 shadow-glow-pink"
                : "border-white/10 bg-white/[0.03]"
            )}
          >
            <div className="relative">
              <Avatar emoji={p.avatar} size="sm" />
              {p.drinks > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-neon-pink text-[10px] font-bold flex items-center justify-center shadow-glow-pink text-white">
                  🍺{p.drinks}
                </span>
              )}
            </div>
            <div className="text-[11px] font-display uppercase tracking-wider text-white/80 max-w-[80px] truncate">
              {p.name}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
