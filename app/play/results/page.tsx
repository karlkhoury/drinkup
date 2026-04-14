"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

import { useGame } from "@/lib/store";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { SoundManager } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export default function ResultsPage() {
  const router = useRouter();
  const { players, reset, startGame } = useGame();

  useEffect(() => {
    if (!players.length) {
      router.replace("/");
      return;
    }
    SoundManager.playWin();
    // Confetti celebration
    const end = Date.now() + 2000;
    const colors = ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800", "#B14EFF"];
    const frame = () => {
      try {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors,
        });
      } catch {}
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, [players.length, router]);

  if (!players.length) return null;

  const sortedByScore = [...players].sort(
    (a, b) => b.correct - a.correct || a.drinks - b.drinks
  );
  const drunkest = [...players].sort((a, b) => b.drinks - a.drinks)[0];
  const bigBrain = [...players].sort((a, b) => b.correct - a.correct)[0];
  const bravest = [...players].sort((a, b) => b.dares - a.dares)[0];
  const totalSips = players.reduce((s, p) => s + p.drinks, 0);

  return (
    <div className="min-h-dvh px-4 py-8 pb-24">
      <div className="max-w-md mx-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-2"
        >
          <Logo size="md" />
          <p className="text-sm font-display uppercase tracking-widest text-white/50">
            Game Over · Results
          </p>
        </motion.div>

        {/* Awards */}
        <div className="grid grid-cols-1 gap-3">
          <AwardCard
            label="Drunkest Player"
            player={drunkest}
            emoji="🍺"
            subtitle={`${drunkest.drinks} drink${drunkest.drinks === 1 ? "" : "s"}`}
            color="pink"
            delay={0.1}
          />
          <AwardCard
            label="Big Brain"
            player={bigBrain}
            emoji="🧠"
            subtitle={`${bigBrain.correct} correct`}
            color="blue"
            delay={0.2}
          />
          <AwardCard
            label="Bravest Soul"
            player={bravest}
            emoji="🔥"
            subtitle={`${bravest.dares} dare${bravest.dares === 1 ? "" : "s"} taken`}
            color="gold"
            delay={0.3}
          />
        </div>

        {/* Full leaderboard */}
        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Leaderboard</h2>
          <ol className="flex flex-col gap-2">
            {sortedByScore.map((p, i) => (
              <motion.li
                key={p.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className={cn(
                  "flex items-center gap-3 p-2 rounded-2xl",
                  i === 0
                    ? "bg-neon-gold/10 border border-neon-gold/40"
                    : "bg-white/[0.03] border border-white/10"
                )}
              >
                <span
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center font-display text-sm",
                    i === 0
                      ? "bg-neon-gold text-black"
                      : "bg-white/10 text-white/70"
                  )}
                >
                  {i + 1}
                </span>
                <Avatar emoji={p.avatar} size="sm" />
                <span className="flex-1 font-display text-white uppercase tracking-wide text-sm">
                  {p.name}
                </span>
                <div className="flex gap-1.5 text-xs font-body">
                  <span className="text-neon-green">✓{p.correct}</span>
                  <span className="text-neon-pink">🍺{p.drinks}</span>
                </div>
              </motion.li>
            ))}
          </ol>
        </Card>

        {/* Stats */}
        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Stats</h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Sips Taken" value={totalSips} color="pink" />
            <Stat
              label="Correct"
              value={players.reduce((s, p) => s + p.correct, 0)}
              color="green"
            />
            <Stat
              label="Dares"
              value={players.reduce((s, p) => s + p.dares, 0)}
              color="gold"
            />
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Button
            size="xl"
            glow
            fullWidth
            onClick={() => {
              startGame();
              router.push("/play/game");
            }}
          >
            Play Again 🍻
          </Button>
          <Link href="/play/setup" className="w-full">
            <Button variant="secondary" size="lg" fullWidth>
              Change Setup
            </Button>
          </Link>
          <Link href="/" className="w-full">
            <Button
              variant="ghost"
              size="md"
              fullWidth
              onClick={() => reset()}
            >
              Quit to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function AwardCard({
  label,
  player,
  emoji,
  subtitle,
  color,
  delay,
}: {
  label: string;
  player: { name: string; avatar: string };
  emoji: string;
  subtitle: string;
  color: "pink" | "blue" | "green" | "gold" | "purple";
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 220 }}
    >
      <Card glow={color} className="p-4 flex items-center gap-4">
        <div className="text-4xl">{emoji}</div>
        <div className="flex-1">
          <p className="text-xs font-display uppercase tracking-widest text-white/50">
            {label}
          </p>
          <p className="font-display text-xl text-white">{player.name}</p>
          <p className="text-xs text-white/60">{subtitle}</p>
        </div>
        <Avatar emoji={player.avatar} size="md" />
      </Card>
    </motion.div>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "pink" | "green" | "gold";
}) {
  const colorClass = {
    pink: "text-neon-pink",
    green: "text-neon-green",
    gold: "text-neon-gold",
  }[color];
  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3">
      <div className={cn("font-display text-2xl", colorClass)}>{value}</div>
      <div className="text-[10px] font-display uppercase tracking-widest text-white/50">
        {label}
      </div>
    </div>
  );
}
