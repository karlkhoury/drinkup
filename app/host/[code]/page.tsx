"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

import { useRoom } from "@/lib/useRoom";
import { useMpStore } from "@/lib/mpStore";
import { hasSupabase } from "@/lib/supabase";
import { getDeviceId, getRoomMemory } from "@/lib/device";
import {
  hostStartGame,
  hostNextQuestion,
  hostRevealRound,
  hostSubmitDare,
} from "@/lib/hostLogic";
import { updateRoom, endRoom } from "@/lib/realtime";
import { SupabaseMissingBanner } from "@/components/host/SupabaseMissingBanner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { RoomCode } from "@/components/host/RoomCode";
import { PlayerList } from "@/components/host/PlayerList";
import { SoundManager } from "@/lib/sounds";
import { cn, pick } from "@/lib/utils";
import { saveRecap, type GameRecap } from "@/lib/recaps";
import { recordGameFinished, type Achievement } from "@/lib/achievements";
import { track } from "@/lib/analytics";
import { ShareSheet } from "@/components/share/ShareSheet";
import { AchievementToast } from "@/components/achievements/AchievementToast";

interface PageProps {
  params: { code: string };
}

export default function HostRoomPage({ params }: PageProps) {
  const router = useRouter();
  const code = params.code.toUpperCase();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  useRoom(code);
  const { room, players, answers, loading, error } = useMpStore();

  // guard: we are the actual host (device id matches)
  const [isMyRoom, setIsMyRoom] = useState(true);
  useEffect(() => {
    if (!room) return;
    setIsMyRoom(room.host_device_id === getDeviceId());
  }, [room]);

  // dare turn tracking — random non-host player is the "actor" for dares
  const [dareActorId, setDareActorId] = useState<string | null>(null);
  const [recap, setRecap] = useState<GameRecap | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [achQueue, setAchQueue] = useState<Achievement[]>([]);
  const [recapSaved, setRecapSaved] = useState(false);
  useEffect(() => {
    if (room?.current_question?.type === "dare") {
      const nonHost = players.filter((p) => !p.is_host);
      if (nonHost.length && !dareActorId) {
        setDareActorId(pick(nonHost)!.id);
      }
    } else {
      setDareActorId(null);
    }
  }, [room?.current_question?.id, room?.current_question?.type, players, dareActorId]);

  // speed round timer
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (room?.current_round_status !== "active") return;
    const iv = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [room?.current_round_status, room?.current_round]);

  const secondsElapsed = useMemo(() => {
    if (!room?.current_round_started_at) return 0;
    return Math.floor(
      (Date.now() - new Date(room.current_round_started_at).getTime()) / 1000
    );
  }, [room?.current_round_started_at, tick]);

  const speedLimit = room?.settings.speedRound ? 10 : 0;
  const speedRemaining = speedLimit ? Math.max(0, speedLimit - secondsElapsed) : 0;

  // auto-reveal when speed round expires
  useEffect(() => {
    if (
      isMyRoom &&
      room?.settings.speedRound &&
      room?.current_round_status === "active" &&
      speedLimit > 0 &&
      speedRemaining === 0
    ) {
      handleReveal();
    }

  }, [speedRemaining, speedLimit, room?.current_round_status, isMyRoom]);

  // Save recap + trigger achievements once when game ends (host device only).
  useEffect(() => {
    if (!room || room.status !== "finished" || recapSaved || !isMyRoom) return;
    setRecapSaved(true);
    const actives = players.filter((p) => !p.is_host);
    const mvp = [...actives].sort(
      (a, b) => b.score - a.score || a.drinks - b.drinks
    )[0];
    (async () => {
      const r = await saveRecap({
        mode: "multiplayer",
        roundsPlayed: room.current_round,
        packs: room.settings?.packs ?? [],
        roomCode: room.code,
        players: actives.map((p) => ({
          name: p.name,
          avatar: p.avatar,
          score: p.score,
          drinks: p.drinks,
          dares: p.dares,
        })),
      });
      if (r) setRecap(r);
    })();
    const newly = recordGameFinished({
      players: actives.map((p) => ({
        name: p.name,
        correct: Math.floor(p.score / 10),
        drinks: p.drinks,
        dares: p.dares,
      })),
      mvpName: mvp?.name ?? null,
      includedPacks: room.settings?.packs ?? [],
      isHost: true,
    });
    if (newly.length) setAchQueue((q) => [...q, ...newly]);
    track("game_finished", { mode: "multiplayer", rounds: room.current_round });
  }, [room?.status, recapSaved, isMyRoom, players, room]);

  if (ready && !hasSupabase()) return <SupabaseMissingBanner />;

  if (error && !room) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-white/70">{error}</p>
        <Link href="/">
          <Button variant="secondary">Home</Button>
        </Link>
      </div>
    );
  }

  if (!room || loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-white/60">
        Loading room...
      </div>
    );
  }

  const activePlayers = players.filter((p) => !p.is_host);
  const answeredIds = new Set(answers.map((a) => a.player_id));
  const correctIds = new Set(
    answers.filter((a) => a.is_correct).map((a) => a.player_id)
  );
  const wrongIds = new Set(
    answers.filter((a) => a.is_correct === false).map((a) => a.player_id)
  );

  async function handleStart() {
    if (activePlayers.length < 2) return;
    await hostStartGame(room!);
  }

  async function handleReveal() {
    if (!room) return;
    try {
      SoundManager.playDrumroll();
      await hostRevealRound({
        room,
        players,
        answers,
        targetPlayerId:
          room.current_question?.type === "most_likely"
            ? dareActorId ?? undefined
            : undefined,
      });
      setTimeout(() => {
        try {
          confetti({
            particleCount: 100,
            spread: 90,
            origin: { y: 0.5 },
            colors: ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800", "#B14EFF"],
          });
        } catch {}
        SoundManager.playWin();
      }, 400);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleNext() {
    if (!room) return;
    SoundManager.playWhoosh();
    await hostNextQuestion(room);
  }

  async function togglePowerUp(key: "doubleDrinks" | "speedRound") {
    if (!room) return;
    await updateRoom(room.id, {
      settings: { ...room.settings, [key]: !room.settings[key] } as any,
    });
  }

  // ============= LOBBY =============
  if (room.status === "lobby") {
    return (
      <div className="min-h-dvh px-4 py-6 flex flex-col gap-6">
        <div className="max-w-md mx-auto w-full flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              ← Home
            </Button>
          </Link>
          <Logo size="sm" />
          <div className="w-16" />
        </div>

        <div className="max-w-md mx-auto w-full flex flex-col gap-4">
          <RoomCode code={room.code} />

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg text-white">
                Players{" "}
                <span className="text-white/40">
                  ({activePlayers.length}/{room.settings.maxPlayers})
                </span>
              </h2>
              {activePlayers.length === 0 && (
                <span className="text-xs text-white/40 font-body">
                  Waiting for players...
                </span>
              )}
            </div>
            {activePlayers.length === 0 ? (
              <div className="h-32 flex items-center justify-center text-white/30 font-body text-sm">
                Share the code or QR to get them in.
              </div>
            ) : (
              <PlayerList players={players} />
            )}
          </Card>

          <Button
            onClick={handleStart}
            size="xl"
            glow={activePlayers.length >= 2}
            fullWidth
            disabled={!isMyRoom || activePlayers.length < 2}
          >
            {activePlayers.length < 2
              ? "Need 2+ Players"
              : "Start the Show 🎤"}
          </Button>

          {!isMyRoom && (
            <p className="text-center text-xs text-neon-gold font-body">
              You're viewing this room as a guest (different device).
            </p>
          )}
        </div>
      </div>
    );
  }

  // ============= FINISHED =============
  if (room.status === "finished") {
    const sorted = [...activePlayers].sort(
      (a, b) => b.score - a.score || a.drinks - b.drinks
    );
    const drunkest = [...activePlayers].sort((a, b) => b.drinks - a.drinks)[0];
    return (
      <div className="min-h-dvh px-4 py-8 pb-24">
        <div className="max-w-md mx-auto flex flex-col gap-5">
          <div className="text-center">
            <Logo size="md" />
            <p className="text-sm font-display uppercase tracking-widest text-white/50 mt-2">
              Game over
            </p>
          </div>

          {sorted[0] && (
            <Card glow="gold" className="p-5 flex items-center gap-4">
              <div className="text-5xl">👑</div>
              <div className="flex-1">
                <div className="text-xs font-display uppercase tracking-widest text-white/60">
                  Champion
                </div>
                <div className="font-display text-2xl text-white">
                  {sorted[0].name}
                </div>
                <div className="text-xs text-white/60">
                  {sorted[0].score} pts · {sorted[0].drinks} 🍺
                </div>
              </div>
              <Avatar emoji={sorted[0].avatar} size="lg" />
            </Card>
          )}

          {drunkest && (
            <Card glow="pink" className="p-4 flex items-center gap-3">
              <div className="text-3xl">🍺</div>
              <div className="flex-1">
                <div className="text-xs font-display uppercase tracking-widest text-white/60">
                  Drunkest
                </div>
                <div className="font-display text-lg text-white">
                  {drunkest.name} · {drunkest.drinks} sips
                </div>
              </div>
              <Avatar emoji={drunkest.avatar} size="md" />
            </Card>
          )}

          <Card className="p-4">
            <h2 className="font-display text-lg text-white mb-2">Leaderboard</h2>
            <ol className="flex flex-col gap-1.5">
              {sorted.map((p, i) => (
                <li
                  key={p.id}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-xl",
                    i === 0
                      ? "bg-neon-gold/10 border border-neon-gold/40"
                      : "bg-white/[0.03]"
                  )}
                >
                  <span className="w-6 text-center font-display text-sm text-white/60">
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

          <div className="flex flex-col gap-2">
            <Button
              variant="gold"
              size="lg"
              glow
              fullWidth
              onClick={() => setShareOpen(true)}
              disabled={!recap}
            >
              {recap ? "📲 Share Recap" : "Saving recap..."}
            </Button>
            <Link href="/host/create" className="w-full">
              <Button size="lg" fullWidth>
                New Room 🎉
              </Button>
            </Link>
            <Link href="/" className="w-full">
              <Button variant="ghost" fullWidth>
                Home
              </Button>
            </Link>
          </div>
        </div>

        <ShareSheet
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          players={activePlayers.map((p) => ({
            name: p.name,
            avatar: p.avatar,
            score: p.score,
            drinks: p.drinks,
            dares: p.dares,
          }))}
          roundsPlayed={recap?.rounds_played ?? room.current_round}
          code={room.code}
          shortId={recap?.short_id}
        />
        <AchievementToast
          queue={achQueue}
          onDone={() => setAchQueue((q) => q.slice(1))}
        />
      </div>
    );
  }

  // ============= PLAYING =============
  const q = room.current_question;
  const revealed = room.current_round_status === "revealed";
  const waitingOn = activePlayers.length - answeredIds.size;

  return (
    <div className="min-h-dvh px-4 py-4 pb-24 flex flex-col">
      {/* Header */}
      <div className="max-w-xl mx-auto w-full flex items-center justify-between mb-4">
        <div className="font-display text-xs uppercase tracking-widest text-white/50">
          Room <span className="text-neon-pink">{room.code}</span>
        </div>
        <div className="font-display text-xs uppercase tracking-widest text-white/50">
          Round {room.current_round}/{room.total_rounds}
        </div>
        <button
          onClick={async () => {
            if (confirm("End this game?")) await endRoom(room.id);
          }}
          className="font-display text-xs uppercase tracking-widest text-white/50 hover:text-neon-pink"
        >
          End
        </button>
      </div>

      {/* Question card */}
      {q && (
        <div className="max-w-xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id + room.current_round_status}
              initial={{ opacity: 0, rotateX: 90, y: 20 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, rotateX: -90, y: -20 }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
              style={{ transformPerspective: 1000 }}
            >
              <Card glow={revealed ? "green" : "purple"} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <CategoryBadge category={q.category} />
                  <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest text-white/40">
                    {speedLimit > 0 && !revealed && (
                      <span className="text-neon-gold animate-pulse">
                        ⏱ {speedRemaining}s
                      </span>
                    )}
                    <span>{q.difficulty}</span>
                  </div>
                </div>

                <p className="font-display text-2xl sm:text-3xl text-white leading-snug whitespace-pre-line mb-5">
                  {q.text}
                </p>

                {/* Trivia options — host view shows who picked what */}
                {q.type === "trivia" && q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options as any[]).map((opt, i) => {
                      const pickers = answers.filter(
                        (a) => a.answer?.optionIdx === i
                      );
                      return (
                        <div
                          key={i}
                          className={cn(
                            "p-3 rounded-2xl border",
                            revealed && opt.is_correct
                              ? "bg-neon-green/20 border-neon-green shadow-glow-green"
                              : revealed
                                ? "bg-white/[0.02] border-white/10 opacity-60"
                                : "bg-white/5 border-white/15"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm text-white">
                              {["A", "B", "C", "D"][i]}
                            </span>
                            <span className="flex-1 text-white">{opt.text}</span>
                            {revealed && opt.is_correct && (
                              <span className="text-neon-green">✓</span>
                            )}
                          </div>
                          {pickers.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {pickers.map((a) => {
                                const p = players.find((pp) => pp.id === a.player_id);
                                return p ? (
                                  <span key={a.id} className="text-lg">
                                    {p.avatar}
                                  </span>
                                ) : null;
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Most Likely To — host picks who drinks */}
                {q.type === "most_likely" && !revealed && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {activePlayers.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setDareActorId(p.id)}
                        className={cn(
                          "flex flex-col items-center gap-1 p-2 rounded-2xl border transition-all",
                          dareActorId === p.id
                            ? "bg-neon-pink/20 border-neon-pink shadow-glow-pink"
                            : "bg-white/5 border-white/15 hover:border-white/30"
                        )}
                      >
                        <Avatar emoji={p.avatar} size="sm" />
                        <span className="font-display text-[10px] uppercase text-white">
                          {p.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {q.type === "most_likely" && revealed && dareActorId && (
                  <div className="text-center">
                    <p className="font-display text-2xl text-neon-pink">
                      {activePlayers.find((p) => p.id === dareActorId)?.name}{" "}
                      drinks 🍺
                    </p>
                  </div>
                )}

                {/* Dare — host assigns and resolves */}
                {q.type === "dare" && (
                  <div className="flex flex-col gap-3">
                    {dareActorId && (
                      <div className="flex items-center justify-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/15">
                        <span className="text-xs font-display uppercase text-white/50">
                          Dare goes to
                        </span>
                        <Avatar
                          emoji={
                            activePlayers.find((p) => p.id === dareActorId)?.avatar || "🎲"
                          }
                          size="sm"
                        />
                        <span className="font-display text-white">
                          {activePlayers.find((p) => p.id === dareActorId)?.name}
                        </span>
                      </div>
                    )}
                    {!revealed && dareActorId && (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="gold"
                          onClick={async () => {
                            await hostSubmitDare({
                              roomId: room.id,
                              roundNumber: room.current_round,
                              questionId: q.id,
                              playerId: dareActorId,
                              accepted: true,
                            });
                          }}
                        >
                          They did it 🔥
                        </Button>
                        <Button
                          variant="danger"
                          onClick={async () => {
                            await hostSubmitDare({
                              roomId: room.id,
                              roundNumber: room.current_round,
                              questionId: q.id,
                              playerId: dareActorId,
                              accepted: false,
                            });
                          }}
                        >
                          They drank 🍺
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* WYR */}
                {q.type === "would_you_rather" && (
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1].map((c) => {
                      const voters = answers.filter(
                        (a) => a.answer?.choice === c
                      );
                      return (
                        <div
                          key={c}
                          className="p-3 rounded-2xl border border-white/15 bg-white/5"
                        >
                          <div className="font-display text-sm text-white mb-2">
                            {c === 0 ? "A" : "B"} ({voters.length})
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            {voters.map((a) => {
                              const p = players.find((pp) => pp.id === a.player_id);
                              return p ? (
                                <span key={a.id} className="text-xl">
                                  {p.avatar}
                                </span>
                              ) : null;
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Waiting + Player strip */}
      <div className="max-w-xl mx-auto w-full mt-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-display uppercase tracking-widest text-white/50">
            Players
          </span>
          {!revealed &&
            q?.type !== "dare" &&
            q?.type !== "most_likely" && (
              <span className="text-xs font-display uppercase tracking-widest text-neon-blue">
                {waitingOn > 0
                  ? `Waiting on ${waitingOn}...`
                  : "All answered — ready to reveal"}
              </span>
            )}
        </div>
        <PlayerList
          players={players}
          answeredIds={answeredIds}
          highlightCorrectIds={revealed ? correctIds : undefined}
          highlightWrongIds={revealed ? wrongIds : undefined}
        />
      </div>

      {/* Power-ups */}
      <div className="max-w-xl mx-auto w-full mt-5 flex gap-2 flex-wrap justify-center">
        <button
          onClick={() => togglePowerUp("doubleDrinks")}
          className={cn(
            "text-xs font-display uppercase px-3 py-1.5 rounded-full border",
            room.settings.doubleDrinks
              ? "bg-neon-pink/20 border-neon-pink text-neon-pink shadow-glow-pink"
              : "bg-white/[0.03] border-white/15 text-white/60"
          )}
        >
          2x Drinks
        </button>
        <button
          onClick={() => togglePowerUp("speedRound")}
          className={cn(
            "text-xs font-display uppercase px-3 py-1.5 rounded-full border",
            room.settings.speedRound
              ? "bg-neon-gold/20 border-neon-gold text-neon-gold shadow-glow-gold"
              : "bg-white/[0.03] border-white/15 text-white/60"
          )}
        >
          ⏱ Speed Round
        </button>
      </div>

      {/* Controls */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-bg-deep via-bg-deep/95 to-transparent pt-8 z-20">
        <div className="max-w-xl mx-auto flex gap-2">
          {!revealed ? (
            <Button
              size="lg"
              fullWidth
              glow
              onClick={handleReveal}
              disabled={!isMyRoom}
            >
              🥁 Reveal
            </Button>
          ) : (
            <Button
              size="lg"
              fullWidth
              glow
              onClick={handleNext}
              disabled={!isMyRoom}
            >
              Next →
            </Button>
          )}
          <Button
            variant="secondary"
            size="lg"
            onClick={handleNext}
            disabled={!isMyRoom}
          >
            Skip
          </Button>
        </div>
      </div>
    </div>
  );
}
