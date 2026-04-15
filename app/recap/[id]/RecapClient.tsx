"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RecapCard } from "@/components/share/RecapCard";
import { ShareSheet } from "@/components/share/ShareSheet";
import type { GameRecap } from "@/lib/recaps";

export function RecapClient({ recap }: { recap: GameRecap }) {
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 90,
        origin: { y: 0.4 },
        colors: ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800", "#B14EFF"],
      });
    } catch {}
  }, []);

  const sorted = [...recap.players].sort(
    (a, b) => b.score - a.score || a.drinks - b.drinks
  );
  const mvp = sorted[0];

  return (
    <div className="min-h-dvh flex flex-col items-center px-4 py-6 pb-20">
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <Link href="/">
          <Button variant="ghost" size="sm">
            🍻 Home
          </Button>
        </Link>
        <Logo size="sm" />
        <div className="w-12" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 18 }}
        className="mb-5"
      >
        <p className="text-xs font-display uppercase tracking-widest text-white/50 text-center mb-2">
          Game Recap
        </p>
        <RecapCard
          players={recap.players}
          roundsPlayed={recap.rounds_played}
          code={recap.room_code || undefined}
          shortId={recap.short_id}
        />
      </motion.div>

      <div className="w-full max-w-md flex flex-col gap-3">
        <Button size="lg" glow fullWidth onClick={() => setShareOpen(true)}>
          📲 Share This Recap
        </Button>
        <Link href="/host/create" className="w-full">
          <Button variant="secondary" size="lg" fullWidth>
            Start Your Own Game
          </Button>
        </Link>
      </div>

      {mvp && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-white/50 text-center text-sm max-w-xs"
        >
          <span className="text-neon-gold font-display">{mvp.name}</span>{" "}
          dominated. The rest of the group took{" "}
          <span className="text-neon-pink font-display">
            {recap.players.reduce((s, p) => s + p.drinks, 0)}
          </span>{" "}
          sips.
        </motion.p>
      )}

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        players={recap.players}
        roundsPlayed={recap.rounds_played}
        code={recap.room_code || undefined}
        shortId={recap.short_id}
      />
    </div>
  );
}
