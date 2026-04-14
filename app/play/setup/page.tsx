"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { CATEGORIES } from "@/data/categories";
import { AVATARS, cn, randomAvatar } from "@/lib/utils";
import type { CategoryId, Difficulty } from "@/types/game";
import { SoundManager } from "@/lib/sounds";

export default function SetupPage() {
  const router = useRouter();
  const {
    players,
    addPlayer,
    removePlayer,
    selectedCategories,
    setCategories,
    difficulty,
    setDifficulty,
    rounds,
    setRounds,
    startGame,
  } = useGame();

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<string>(() => randomAvatar());
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const takenAvatars = players.map((p) => p.avatar);

  const handleAdd = () => {
    if (!name.trim()) {
      setError("Give them a name, legend.");
      return;
    }
    if (players.length >= 10) {
      setError("Max 10 players. Pick your favorites.");
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === name.trim().toLowerCase())) {
      setError("Names must be unique.");
      return;
    }
    addPlayer(name, avatar);
    setName("");
    setAvatar(randomAvatar([...takenAvatars, avatar]));
    setError(null);
    SoundManager.playTap();
  };

  const toggleCategory = (id: CategoryId) => {
    if (selectedCategories.includes(id)) {
      if (selectedCategories.length === 1) return; // keep at least 1
      setCategories(selectedCategories.filter((c) => c !== id));
    } else {
      setCategories([...selectedCategories, id]);
    }
    SoundManager.playTap();
  };

  const handleStart = () => {
    if (players.length < 2) {
      setError("Need at least 2 players to party.");
      return;
    }
    startGame();
    router.push("/play/game");
  };

  return (
    <div className="min-h-dvh px-4 py-6 sm:py-10 pb-32">
      <div className="max-w-md mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              ← Back
            </Button>
          </Link>
          <h1 className="font-display text-xl text-white">Setup</h1>
          <div className="w-16" />
        </div>

        {/* Players */}
        <Card glow="pink" className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-white">
              Players{" "}
              <span className="text-white/40">({players.length}/10)</span>
            </h2>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            <div className="flex gap-2">
              <button
                onClick={() => setAvatarPickerOpen((o) => !o)}
                className="flex-shrink-0"
                aria-label="Choose avatar"
              >
                <Avatar emoji={avatar} size="md" glow />
              </button>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                placeholder="Player name..."
                maxLength={16}
                className="flex-1 bg-white/5 border border-white/15 rounded-2xl px-4 text-white placeholder-white/30 font-body focus:outline-none focus:border-neon-pink/60 focus:bg-white/10 transition-all"
              />
              <Button onClick={handleAdd} size="md" disabled={!name.trim()}>
                Add
              </Button>
            </div>

            <AnimatePresence>
              {avatarPickerOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-10 gap-1 pt-1">
                    {AVATARS.map((a) => {
                      const taken = takenAvatars.includes(a);
                      return (
                        <button
                          key={a}
                          disabled={taken}
                          onClick={() => {
                            setAvatar(a);
                            setAvatarPickerOpen(false);
                          }}
                          className={cn(
                            "text-2xl p-1.5 rounded-lg transition",
                            avatar === a
                              ? "bg-neon-pink/30 shadow-glow-pink"
                              : "bg-white/5 hover:bg-white/10",
                            taken && "opacity-20 cursor-not-allowed"
                          )}
                        >
                          {a}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-neon-pink font-body"
              >
                {error}
              </motion.p>
            )}
          </div>

          <AnimatePresence initial={false}>
            {players.length > 0 && (
              <motion.ul
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col gap-2"
              >
                {players.map((p) => (
                  <motion.li
                    key={p.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-2 pr-3"
                  >
                    <Avatar emoji={p.avatar} size="sm" />
                    <span className="flex-1 font-body text-white">{p.name}</span>
                    <button
                      onClick={() => removePlayer(p.id)}
                      className="text-white/40 hover:text-neon-pink p-2 transition-colors"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </Card>

        {/* Categories */}
        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Categories</h2>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => {
              const selected = selectedCategories.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleCategory(c.id)}
                  className={cn(
                    "relative text-left p-3 rounded-2xl border transition-all",
                    selected
                      ? "bg-white/10 border-white/40 shadow-glow-purple"
                      : "bg-white/[0.02] border-white/10 hover:border-white/25",
                    c.isPremium && !selected && "opacity-80"
                  )}
                >
                  <div className="text-2xl mb-1">{c.emoji}</div>
                  <div className="font-display text-xs uppercase tracking-wider text-white leading-tight">
                    {c.name}
                  </div>
                  {c.isPremium && (
                    <span className="absolute top-1.5 right-1.5 text-[9px] font-display uppercase bg-neon-gold/20 text-neon-gold px-1.5 py-0.5 rounded-full border border-neon-gold/40">
                      PRO
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Difficulty + Rounds */}
        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Difficulty</h2>
          <div className="grid grid-cols-4 gap-2 mb-5">
            {(["any", "easy", "medium", "hard"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d as Difficulty | "any")}
                className={cn(
                  "py-2 rounded-xl text-xs font-display uppercase tracking-wider border transition-all",
                  difficulty === d
                    ? "bg-neon-blue/20 border-neon-blue text-neon-blue shadow-glow-blue"
                    : "bg-white/[0.02] border-white/10 text-white/60 hover:text-white"
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <h2 className="font-display text-lg text-white mb-2">
            Rounds <span className="text-neon-gold">{rounds}</span>
          </h2>
          <input
            type="range"
            min={5}
            max={30}
            value={rounds}
            onChange={(e) => setRounds(parseInt(e.target.value))}
            className="w-full accent-neon-pink"
          />
          <div className="flex justify-between text-xs text-white/40 font-display uppercase mt-1">
            <span>Short</span>
            <span>Long night</span>
          </div>
        </Card>
      </div>

      {/* Sticky start button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-bg-deep via-bg-deep/95 to-transparent pt-8 z-20">
        <div className="max-w-md mx-auto">
          <Button
            onClick={handleStart}
            size="xl"
            glow={players.length >= 2}
            fullWidth
            disabled={players.length < 2}
          >
            {players.length < 2 ? "Add 2+ Players" : "Let's Go 🍻"}
          </Button>
        </div>
      </div>
    </div>
  );
}
