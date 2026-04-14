"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

import { useRoom } from "@/lib/useRoom";
import { useMpStore } from "@/lib/mpStore";
import { hasSupabase } from "@/lib/supabase";
import {
  getDeviceId,
  getRoomMemory,
  setRoomMemory,
  clearRoomMemory,
} from "@/lib/device";
import { submitAnswer, bumpPlayerPresence } from "@/lib/realtime";
import { SupabaseMissingBanner } from "@/components/host/SupabaseMissingBanner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { DrinkAnimation } from "@/components/game/DrinkAnimation";
import { SoundManager, vibrate } from "@/lib/sounds";
import { cn, shuffle } from "@/lib/utils";

interface PageProps {
  params: { code: string };
}

export default function PlayerRoomPage({ params }: PageProps) {
  const router = useRouter();
  const code = params.code.toUpperCase();

  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  useRoom(code);
  const { room, players, answers, me, setMe, loading, error } = useMpStore();
  const [picked, setPicked] = useState<any>(null);
  const [questionStartAt, setQuestionStartAt] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Resolve "me" from local room memory
  useEffect(() => {
    if (!players.length) return;
    const memory = getRoomMemory(code);
    const byId = memory.playerId
      ? players.find((p) => p.id === memory.playerId)
      : undefined;
    const byDevice = players.find((p) => p.device_id === getDeviceId());
    const found = byId || byDevice || null;
    setMe(found);
    if (found) {
      setRoomMemory(code, {
        playerId: found.id,
        name: found.name,
        avatar: found.avatar,
        role: found.is_host ? "host" : "player",
      });
    }
  }, [players, code, setMe]);

  // Keep presence fresh
  useEffect(() => {
    if (!me) return;
    bumpPlayerPresence(me.id);
    const iv = setInterval(() => bumpPlayerPresence(me.id), 15000);
    return () => clearInterval(iv);
  }, [me]);

  // Reset per-round local state
  useEffect(() => {
    setPicked(null);
    setShowResult(false);
    if (room?.current_round_status === "active" && room.current_round_started_at) {
      setQuestionStartAt(new Date(room.current_round_started_at).getTime());
    }
  }, [room?.current_round, room?.current_round_status, room?.current_round_started_at]);

  // Show result animation on reveal
  useEffect(() => {
    if (room?.current_round_status === "revealed") {
      setShowResult(true);
      const myAnswer = answers.find((a) => a.player_id === me?.id);
      if (myAnswer?.is_correct) {
        try {
          confetti({
            particleCount: 60,
            spread: 80,
            origin: { y: 0.6 },
            colors: ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800"],
          });
        } catch {}
        SoundManager.playCorrect();
      } else if (myAnswer?.is_correct === false) {
        SoundManager.playDrink();
        vibrate([80, 40, 80, 40, 160]);
      }
      const t = setTimeout(() => setShowResult(false), 1800);
      return () => clearTimeout(t);
    }
  }, [room?.current_round_status, answers, me?.id]);

  if (ready && !hasSupabase()) return <SupabaseMissingBanner />;

  if (error && !room) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-white/70">{error}</p>
        <Link href="/join">
          <Button variant="secondary">Different Room</Button>
        </Link>
      </div>
    );
  }

  if (!room || loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-white/60">
        Loading...
      </div>
    );
  }

  // not joined yet → shouldn't be here
  if (!me && players.length >= 0) {
    // if we truly never joined, bounce to /join
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-white/70">You haven't joined this room yet.</p>
        <Link href={`/join?code=${code}`}>
          <Button>Join Room {code}</Button>
        </Link>
      </div>
    );
  }

  const q = room.current_question;
  const revealed = room.current_round_status === "revealed";
  const myAnswer = answers.find((a) => a.player_id === me!.id);
  const hasAnswered = !!myAnswer;

  async function answerTrivia(origIdx: number) {
    if (!me || !q || picked !== null) return;
    const isCorrect = !!(q.options as any[])?.[origIdx]?.is_correct;
    setPicked(origIdx);
    const responseMs = questionStartAt ? Date.now() - questionStartAt : undefined;
    if (isCorrect) {
      SoundManager.playCorrect();
      vibrate(20);
    } else {
      SoundManager.playWrong();
      vibrate([60, 40, 60]);
    }
    await submitAnswer({
      roomId: room!.id,
      roundNumber: room!.current_round,
      playerId: me.id,
      questionId: q.id,
      answer: { optionIdx: origIdx },
      isCorrect,
      responseMs,
    });
  }

  async function answerWYR(choice: 0 | 1) {
    if (!me || !q || picked !== null) return;
    setPicked(choice);
    SoundManager.playTap();
    await submitAnswer({
      roomId: room!.id,
      roundNumber: room!.current_round,
      playerId: me.id,
      questionId: q.id,
      answer: { choice },
    });
  }

  // ============= LOBBY =============
  if (room.status === "lobby") {
    const others = players.filter((p) => !p.is_host && p.id !== me?.id);
    return (
      <div className="min-h-dvh px-4 py-8 flex flex-col">
        <div className="max-w-md mx-auto w-full flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              ← Home
            </Button>
          </Link>
          <Logo size="sm" />
          <button
            onClick={() => {
              if (confirm("Leave this room?")) {
                clearRoomMemory(code);
                router.push("/");
              }
            }}
            className="text-xs font-display uppercase tracking-widest text-white/50"
          >
            Leave
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-5 max-w-md mx-auto w-full">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <p className="text-xs font-display uppercase tracking-widest text-white/50 mb-1">
              You're in — waiting for the MC to start
            </p>
            <p className="font-display text-5xl text-gradient mb-4">{code}</p>
          </motion.div>

          {me && (
            <Card glow="pink" className="p-5 w-full flex items-center gap-3">
              <Avatar emoji={me.avatar} size="lg" glow />
              <div className="flex-1">
                <div className="text-xs font-display uppercase tracking-widest text-white/50">
                  You
                </div>
                <div className="font-display text-2xl text-white">
                  {me.name}
                </div>
              </div>
            </Card>
          )}

          <Card className="p-4 w-full">
            <div className="text-xs font-display uppercase tracking-widest text-white/50 mb-2">
              Also in ({others.length})
            </div>
            {others.length === 0 ? (
              <div className="h-20 flex items-center justify-center text-white/30 text-sm">
                Just you so far...
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {others.map((p) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      className="flex flex-col items-center gap-1 p-2 bg-white/5 rounded-xl border border-white/10"
                    >
                      <Avatar emoji={p.avatar} size="sm" />
                      <span className="font-display text-[10px] uppercase text-white">
                        {p.name}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </Card>

          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-sm font-body text-white/60"
          >
            Waiting for host...
          </motion.div>
        </div>
      </div>
    );
  }

  // ============= FINISHED =============
  if (room.status === "finished") {
    const sorted = [...players]
      .filter((p) => !p.is_host)
      .sort((a, b) => b.score - a.score || a.drinks - b.drinks);
    const myRank = sorted.findIndex((p) => p.id === me?.id) + 1;
    return (
      <div className="min-h-dvh px-4 py-8 flex flex-col items-center gap-6">
        <Logo size="md" />
        <Card glow="gold" className="p-6 w-full max-w-md text-center">
          <p className="text-xs font-display uppercase tracking-widest text-white/50 mb-1">
            Final Rank
          </p>
          <p className="font-display text-6xl text-gradient mb-2">#{myRank}</p>
          {me && (
            <>
              <Avatar emoji={me.avatar} size="lg" glow className="mx-auto" />
              <p className="font-display text-xl text-white mt-3">{me.name}</p>
              <p className="text-white/60 text-sm">
                {me.score} pts · {me.drinks} 🍺
              </p>
            </>
          )}
        </Card>
        <Card className="p-4 w-full max-w-md">
          <h2 className="font-display text-sm text-white mb-2 uppercase tracking-wider">
            Leaderboard
          </h2>
          <ol className="flex flex-col gap-1">
            {sorted.map((p, i) => (
              <li
                key={p.id}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-xl",
                  p.id === me?.id ? "bg-neon-pink/15 border border-neon-pink/40" : ""
                )}
              >
                <span className="w-6 text-center font-display text-xs text-white/60">
                  {i + 1}
                </span>
                <Avatar emoji={p.avatar} size="sm" />
                <span className="flex-1 font-display text-sm text-white">
                  {p.name}
                </span>
                <span className="text-neon-blue text-xs">{p.score}</span>
                <span className="text-neon-pink text-xs">🍺{p.drinks}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Link href="/">
          <Button size="lg" glow>
            Home
          </Button>
        </Link>
      </div>
    );
  }

  // ============= PLAYING =============
  return (
    <div className="min-h-dvh px-4 py-4 pb-10 flex flex-col">
      {/* Top bar */}
      <div className="max-w-md mx-auto w-full flex items-center justify-between mb-4">
        {me && (
          <div className="flex items-center gap-2">
            <Avatar emoji={me.avatar} size="sm" />
            <div className="flex flex-col">
              <span className="font-display text-xs text-white uppercase tracking-wider">
                {me.name}
              </span>
              <div className="flex gap-2 text-[10px]">
                <span className="text-neon-blue">{me.score} pts</span>
                <span className="text-neon-pink">🍺{me.drinks}</span>
              </div>
            </div>
          </div>
        )}
        <div className="text-xs font-display uppercase tracking-widest text-white/50">
          R{room.current_round}/{room.total_rounds}
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto gap-5">
        {q ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id + room.current_round_status}
              initial={{ opacity: 0, y: 30, rotateX: 60 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -30, rotateX: -60 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
              style={{ transformPerspective: 1000 }}
              className="w-full"
            >
              <Card glow={revealed ? "green" : "purple"} className="p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <CategoryBadge category={q.category} />
                  <span className="text-xs font-display uppercase tracking-widest text-white/40">
                    {q.difficulty}
                  </span>
                </div>
                <p className="font-display text-xl sm:text-2xl text-white leading-snug whitespace-pre-line mb-4">
                  {q.text}
                </p>

                {/* TRIVIA */}
                {q.type === "trivia" && q.options && (
                  <TriviaButtons
                    options={q.options as any[]}
                    disabled={hasAnswered || revealed}
                    picked={picked ?? (myAnswer?.answer.optionIdx ?? null)}
                    revealed={revealed}
                    onPick={answerTrivia}
                  />
                )}

                {/* WYR */}
                {q.type === "would_you_rather" && q.options && (
                  <div className="grid grid-cols-1 gap-2">
                    {[0, 1].map((c) => {
                      const label = (q.options as string[])[c];
                      const isPicked =
                        picked === c || myAnswer?.answer.choice === c;
                      return (
                        <button
                          key={c}
                          disabled={hasAnswered || revealed}
                          onClick={() => answerWYR(c as 0 | 1)}
                          className={cn(
                            "p-4 rounded-2xl border transition-all text-left",
                            isPicked
                              ? c === 0
                                ? "bg-neon-pink/20 border-neon-pink shadow-glow-pink"
                                : "bg-neon-blue/20 border-neon-blue shadow-glow-blue"
                              : "bg-white/5 border-white/15 hover:border-white/30"
                          )}
                        >
                          <span className="font-display text-sm mr-2">
                            {c === 0 ? "A" : "B"}
                          </span>
                          <span className="text-white text-base">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* MOST LIKELY / DARE — player just watches */}
                {(q.type === "most_likely" || q.type === "dare") && (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-6xl"
                    >
                      {q.type === "dare" ? "🎭" : "👀"}
                    </motion.div>
                    <p className="text-white/70 text-sm text-center">
                      {q.type === "dare"
                        ? "The MC is picking who takes the dare..."
                        : "Everyone's pointing. Watch the host screen."}
                    </p>
                  </div>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
        ) : (
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="text-5xl"
          >
            🎲
          </motion.div>
        )}

        {/* Status */}
        <div className="text-xs font-display uppercase tracking-widest text-white/50 text-center">
          {revealed
            ? myAnswer?.is_correct
              ? "You got it! 🎉"
              : myAnswer?.is_correct === false
                ? `Wrong. Drink ${q?.drink_penalty || 1}x 🍺`
                : "Revealed"
            : hasAnswered
              ? `Locked in. Waiting on ${
                  players.filter((p) => !p.is_host).length -
                  new Set(answers.map((a) => a.player_id)).size
                } more...`
              : "Tap your answer"}
        </div>
      </div>

      {/* Mini leaderboard strip */}
      <div className="max-w-md mx-auto w-full mt-4 overflow-x-auto no-scrollbar">
        <div className="flex gap-2 justify-center flex-wrap">
          {players
            .filter((p) => !p.is_host)
            .sort((a, b) => b.score - a.score)
            .slice(0, 6)
            .map((p) => (
              <div
                key={p.id}
                className={cn(
                  "flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-display",
                  p.id === me?.id
                    ? "bg-neon-pink/15 border-neon-pink/40 text-white"
                    : "bg-white/[0.03] border-white/10 text-white/60"
                )}
              >
                <span className="text-sm">{p.avatar}</span>
                <span className="uppercase">{p.name}</span>
                <span className="text-neon-blue">{p.score}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Full-screen reveal animation */}
      <DrinkAnimation
        show={showResult}
        sips={q?.drink_penalty || 1}
        variant={
          myAnswer?.is_correct
            ? "correct"
            : myAnswer?.is_correct === false
              ? "drink"
              : "correct"
        }
        label={
          myAnswer?.is_correct
            ? "NICE! ✨"
            : myAnswer?.is_correct === false
              ? `DRINK! 🍺`
              : "REVEAL"
        }
      />
    </div>
  );
}

// ---------- trivia option grid for players ----------
function TriviaButtons({
  options,
  onPick,
  disabled,
  picked,
  revealed,
}: {
  options: { text: string; is_correct: boolean }[];
  onPick: (originalIdx: number) => void;
  disabled: boolean;
  picked: number | null;
  revealed: boolean;
}) {
  // shuffle display order per question
  const order = useMemo(() => shuffle(options.map((_, i) => i)), [options]);
  const letters = ["A", "B", "C", "D"];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {order.map((origIdx, di) => {
        const opt = options[origIdx];
        const isPicked = picked === origIdx;
        const show = revealed;
        const state = show
          ? opt.is_correct
            ? "correct"
            : isPicked
              ? "wrong"
              : "dim"
          : isPicked
            ? "picked"
            : "idle";
        return (
          <motion.button
            key={origIdx}
            disabled={disabled}
            whileTap={{ scale: 0.96 }}
            onClick={() => onPick(origIdx)}
            className={cn(
              "p-3 rounded-2xl border text-left transition-all",
              state === "idle" &&
                "bg-white/[0.04] border-white/15 hover:bg-white/10",
              state === "picked" &&
                "bg-neon-blue/15 border-neon-blue shadow-glow-blue",
              state === "correct" &&
                "bg-neon-green/20 border-neon-green shadow-glow-green",
              state === "wrong" &&
                "bg-neon-pink/20 border-neon-pink shadow-glow-pink animate-shake",
              state === "dim" && "bg-white/[0.02] border-white/10 opacity-50"
            )}
          >
            <div className="flex items-start gap-2">
              <span
                className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center font-display text-xs flex-shrink-0",
                  state === "correct"
                    ? "bg-neon-green text-black"
                    : state === "wrong"
                      ? "bg-neon-pink text-white"
                      : "bg-white/10 text-white/80"
                )}
              >
                {letters[di]}
              </span>
              <span className="text-white pt-0.5">{opt.text}</span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
