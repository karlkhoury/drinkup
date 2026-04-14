"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { RoomPlayerRow } from "@/types/multiplayer";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface Props {
  players: RoomPlayerRow[];
  answeredIds?: Set<string>;
  highlightCorrectIds?: Set<string>;
  highlightWrongIds?: Set<string>;
}

export function PlayerList({
  players,
  answeredIds,
  highlightCorrectIds,
  highlightWrongIds,
}: Props) {
  const active = players.filter((p) => !p.is_host);
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      <AnimatePresence initial={false}>
        {active.map((p) => {
          const answered = answeredIds?.has(p.id);
          const correct = highlightCorrectIds?.has(p.id);
          const wrong = highlightWrongIds?.has(p.id);
          return (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.6, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: -20 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-2xl border transition-all",
                correct
                  ? "bg-neon-green/15 border-neon-green/60 shadow-glow-green"
                  : wrong
                    ? "bg-neon-pink/15 border-neon-pink/60 shadow-glow-pink"
                    : answered
                      ? "bg-neon-blue/10 border-neon-blue/50 shadow-glow-blue"
                      : p.is_connected
                        ? "bg-white/5 border-white/15"
                        : "bg-white/[0.02] border-white/5 opacity-50"
              )}
            >
              <Avatar emoji={p.avatar} size="sm" />
              <span className="font-display text-[10px] uppercase tracking-wider text-white truncate max-w-full">
                {p.name}
              </span>
              <div className="flex gap-1 text-[10px]">
                {p.score > 0 && <span className="text-neon-blue">{p.score}</span>}
                {p.drinks > 0 && <span className="text-neon-pink">🍺{p.drinks}</span>}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
