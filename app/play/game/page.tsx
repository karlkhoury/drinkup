"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

import { useGame } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { QuestionCard } from "@/components/game/QuestionCard";
import { PlayerSpotlight } from "@/components/game/PlayerSpotlight";
import { ScoreBoard } from "@/components/game/ScoreBoard";
import { TriviaOptions } from "@/components/game/TriviaOptions";
import { DrinkAnimation } from "@/components/game/DrinkAnimation";
import { SoundManager, vibrate } from "@/lib/sounds";
import { cn } from "@/lib/utils";

export default function GamePage() {
  const router = useRouter();
  const {
    players,
    currentPlayerIndex,
    currentRound,
    rounds,
    currentQuestion,
    status,
    lastResult,
    answerTrivia,
    pickMostLikely,
    resolveDare,
    resolveWYR,
    nextTurn,
  } = useGame();

  const [showBurst, setShowBurst] = useState(false);
  const [wyrVotes, setWyrVotes] = useState<Record<string, 0 | 1>>({});

  // Guard: redirect home if no game in progress
  useEffect(() => {
    if (status === "idle" || players.length < 2) {
      router.replace("/");
    }
  }, [status, players.length, router]);

  useEffect(() => {
    if (status === "finished") router.replace("/play/results");
  }, [status, router]);

  // Confetti on correct
  useEffect(() => {
    if (lastResult === "correct") {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800", "#B14EFF"],
        });
      } catch {}
      setShowBurst(true);
    } else if (lastResult === "drink" || lastResult === "wrong") {
      SoundManager.playDrink();
      vibrate([80, 40, 80, 40, 160]);
      setShowBurst(true);
    } else if (lastResult === "dare") {
      setShowBurst(true);
    }
    if (lastResult) {
      const t = setTimeout(() => setShowBurst(false), 1600);
      return () => clearTimeout(t);
    }
  }, [lastResult]);

  // reset WYR votes on new question
  useEffect(() => {
    setWyrVotes({});
  }, [currentQuestion?.id]);

  if (!currentQuestion || !players.length) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-white/60">
        Loading...
      </div>
    );
  }

  const currentPlayer = players[currentPlayerIndex];
  const showReveal = status === "reveal";

  const handleWYRResolve = () => {
    // count votes. minority drinks.
    const counts = [0, 0];
    const voters: Record<0 | 1, string[]> = { 0: [], 1: [] };
    for (const [pid, choice] of Object.entries(wyrVotes)) {
      counts[choice]++;
      voters[choice].push(pid);
    }
    if (counts[0] + counts[1] < players.length) return;
    const minority = counts[0] < counts[1] ? 0 : counts[1] < counts[0] ? 1 : -1;
    let drinkers: string[];
    if (minority === -1) {
      drinkers = players.map((p) => p.id); // tie = everyone drinks 🥂
    } else {
      drinkers = voters[minority as 0 | 1];
    }
    resolveWYR(drinkers);
  };

  const allVoted = Object.keys(wyrVotes).length === players.length;

  return (
    <div className="min-h-dvh flex flex-col px-4 py-4">
      {/* Top bar: score strip */}
      <div className="w-full max-w-2xl mx-auto">
        <ScoreBoard players={players} currentId={currentPlayer.id} compact />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col gap-6 items-center justify-center w-full max-w-md mx-auto mt-2">
        {/* Show player spotlight for non-group types */}
        {(currentQuestion.type === "trivia" || currentQuestion.type === "dare") && (
          <PlayerSpotlight
            player={currentPlayer}
            round={currentRound}
            totalRounds={rounds}
          />
        )}

        {(currentQuestion.type === "most_likely" ||
          currentQuestion.type === "would_you_rather") && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-display uppercase tracking-widest text-white/50"
          >
            Round {currentRound} / {rounds} · Group vote
          </motion.div>
        )}

        {/* Question card */}
        <QuestionCard question={currentQuestion}>
          {/* TRIVIA */}
          {currentQuestion.type === "trivia" && (
            <TriviaOptions
              options={currentQuestion.options as any}
              onAnswer={(idx) => answerTrivia(idx)}
              revealed={showReveal}
            />
          )}

          {/* MOST LIKELY TO */}
          {currentQuestion.type === "most_likely" && (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-display uppercase tracking-widest text-white/50 mb-1">
                Everyone point — tap who drinks
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {players.map((p) => (
                  <motion.button
                    key={p.id}
                    whileTap={{ scale: 0.94 }}
                    whileHover={{ scale: 1.04 }}
                    disabled={showReveal}
                    onClick={() => pickMostLikely(p.id)}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all",
                      "bg-white/5 border-white/15 hover:bg-neon-pink/20 hover:border-neon-pink/60 hover:shadow-glow-pink"
                    )}
                  >
                    <Avatar emoji={p.avatar} size="sm" />
                    <span className="text-xs font-body text-white truncate max-w-full">
                      {p.name}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* DARE */}
          {currentQuestion.type === "dare" && !showReveal && (
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <Button
                variant="gold"
                size="lg"
                fullWidth
                onClick={() => resolveDare(true)}
              >
                I'll do it 🔥
              </Button>
              <Button
                variant="danger"
                size="lg"
                fullWidth
                onClick={() => resolveDare(false)}
              >
                I'll drink 🍺
              </Button>
            </div>
          )}

          {/* WOULD YOU RATHER */}
          {currentQuestion.type === "would_you_rather" && !showReveal && (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-display uppercase tracking-widest text-white/50">
                Each player tap A or B · minority drinks
              </p>
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto no-scrollbar">
                {players.map((p) => {
                  const v = wyrVotes[p.id];
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-2xl p-2"
                    >
                      <Avatar emoji={p.avatar} size="sm" />
                      <span className="flex-1 font-body text-sm text-white truncate">
                        {p.name}
                      </span>
                      <div className="flex gap-1">
                        {([0, 1] as const).map((choice) => (
                          <button
                            key={choice}
                            onClick={() =>
                              setWyrVotes((prev) => ({ ...prev, [p.id]: choice }))
                            }
                            className={cn(
                              "w-10 h-10 rounded-xl font-display text-sm transition-all",
                              v === choice
                                ? choice === 0
                                  ? "bg-neon-pink text-white shadow-glow-pink"
                                  : "bg-neon-blue text-black shadow-glow-blue"
                                : "bg-white/5 text-white/60 hover:bg-white/10"
                            )}
                          >
                            {choice === 0 ? "A" : "B"}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button
                size="lg"
                fullWidth
                disabled={!allVoted}
                onClick={handleWYRResolve}
                glow={allVoted}
              >
                {allVoted ? "Reveal & Drink" : `${Object.keys(wyrVotes).length}/${players.length} voted`}
              </Button>
            </div>
          )}
        </QuestionCard>

        {/* Reveal actions */}
        <AnimatePresence>
          {showReveal && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full"
            >
              {currentQuestion.type === "trivia" && (
                <Card
                  glow={lastResult === "correct" ? "green" : "pink"}
                  className="p-4 mb-3 text-center"
                >
                  <p className="text-sm text-white/60 font-body mb-1">
                    {lastResult === "correct"
                      ? "Nailed it. Everyone else... drink if you want 😏"
                      : `Wrong answer. ${currentPlayer.name} drinks ${currentQuestion.drink_penalty}x 🍺`}
                  </p>
                </Card>
              )}
              <Button
                size="lg"
                fullWidth
                onClick={() => {
                  SoundManager.playWhoosh();
                  nextTurn();
                }}
              >
                Next →
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* End / quit */}
      <div className="max-w-md mx-auto w-full mt-4 flex justify-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (confirm("End the game early?")) {
              useGame.setState({ status: "finished" });
            }
          }}
        >
          End Game
        </Button>
      </div>

      {/* Full-screen animation overlay */}
      <DrinkAnimation
        show={showBurst}
        sips={currentQuestion.drink_penalty || 1}
        variant={
          lastResult === "correct"
            ? "correct"
            : lastResult === "dare"
              ? "dare"
              : "drink"
        }
      />
    </div>
  );
}
