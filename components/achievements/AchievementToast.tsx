"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Achievement } from "@/lib/achievements";
import { SoundManager } from "@/lib/sounds";
import { cn } from "@/lib/utils";

interface Props {
  queue: Achievement[];
  onDone: () => void;
}

// Shows each incoming achievement for ~3s, one at a time.
export function AchievementToast({ queue, onDone }: Props) {
  const [current, setCurrent] = useState<Achievement | null>(null);

  useEffect(() => {
    if (current || queue.length === 0) return;
    const next = queue[0];
    setCurrent(next);
    SoundManager.playWin();
    const t = setTimeout(() => {
      setCurrent(null);
      onDone();
    }, 3000);
    return () => clearTimeout(t);
  }, [queue, current, onDone]);

  const glowClass = {
    pink: "shadow-glow-pink border-neon-pink/60",
    blue: "shadow-glow-blue border-neon-blue/60",
    green: "shadow-glow-green border-neon-green/60",
    gold: "shadow-glow-gold border-neon-gold/60",
    purple: "shadow-glow-purple border-neon-purple/60",
  };

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[120] pointer-events-none">
      <AnimatePresence>
        {current && (
          <motion.div
            key={current.slug}
            initial={{ y: -40, opacity: 0, scale: 0.85 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -40, opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-md",
              "bg-bg-card/80",
              glowClass[current.glow]
            )}
          >
            <div className="text-3xl">{current.emoji}</div>
            <div>
              <div className="text-[10px] font-display uppercase tracking-widest text-white/50">
                Achievement unlocked
              </div>
              <div className="font-display text-white">{current.title}</div>
              <div className="text-xs text-white/60">{current.description}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
