"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Player } from "@/types/game";
import { Avatar } from "@/components/ui/Avatar";

interface Props {
  player: Player;
  round: number;
  totalRounds: number;
}

export function PlayerSpotlight({ player, round, totalRounds }: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={player.id + round}
        initial={{ opacity: 0, y: -20, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="flex flex-col items-center gap-3"
      >
        <div className="text-xs font-display uppercase tracking-widest text-white/50">
          Round {round} / {totalRounds} · It's your turn
        </div>
        <div className="flex items-center gap-4">
          <Avatar emoji={player.avatar} size="lg" glow />
          <motion.h2
            initial={{ letterSpacing: "0.5em", opacity: 0 }}
            animate={{ letterSpacing: "0.02em", opacity: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="font-display text-4xl sm:text-5xl text-white drop-shadow-[0_0_18px_rgba(255,45,120,0.6)]"
          >
            {player.name}
          </motion.h2>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
