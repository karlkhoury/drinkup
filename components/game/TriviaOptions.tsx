"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cn, shuffle } from "@/lib/utils";
import type { TriviaOption } from "@/types/game";
import { SoundManager, vibrate } from "@/lib/sounds";

interface Props {
  options: TriviaOption[];
  onAnswer: (originalIndex: number) => void;
  revealed?: boolean;
  chosenOriginalIdx?: number | null;
}

const letters = ["A", "B", "C", "D"];

export function TriviaOptions({ options, onAnswer, revealed, chosenOriginalIdx }: Props) {
  // stable shuffle of original indices per question set
  const order = useMemo(() => shuffle(options.map((_, i) => i)), [options]);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    setPicked(null);
  }, [options]);

  const handle = (origIdx: number) => {
    if (picked !== null || revealed) return;
    setPicked(origIdx);
    const correct = options[origIdx]?.is_correct;
    if (correct) {
      SoundManager.playCorrect();
      vibrate(20);
    } else {
      SoundManager.playWrong();
      vibrate([60, 40, 60]);
    }
    setTimeout(() => onAnswer(origIdx), 700);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {order.map((origIdx, displayIdx) => {
        const opt = options[origIdx];
        const isPicked = picked === origIdx || chosenOriginalIdx === origIdx;
        const showReveal = picked !== null || revealed;
        const state = showReveal
          ? opt.is_correct
            ? "correct"
            : isPicked
              ? "wrong"
              : "dim"
          : "idle";

        return (
          <motion.button
            key={origIdx}
            onClick={() => handle(origIdx)}
            whileTap={{ scale: 0.97 }}
            whileHover={showReveal ? {} : { scale: 1.02 }}
            disabled={showReveal}
            className={cn(
              "relative text-left p-4 rounded-2xl border transition-all overflow-hidden",
              "font-body text-white backdrop-blur-md",
              state === "idle" &&
                "bg-white/[0.04] border-white/15 hover:bg-white/[0.08] hover:border-white/30",
              state === "correct" &&
                "bg-neon-green/20 border-neon-green shadow-glow-green",
              state === "wrong" &&
                "bg-neon-pink/20 border-neon-pink shadow-glow-pink animate-shake",
              state === "dim" && "bg-white/[0.02] border-white/10 opacity-50"
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-lg font-display text-sm flex-shrink-0",
                  state === "correct"
                    ? "bg-neon-green text-black"
                    : state === "wrong"
                      ? "bg-neon-pink text-white"
                      : "bg-white/10 text-white/80"
                )}
              >
                {letters[displayIdx]}
              </span>
              <span className="text-base sm:text-lg leading-snug pt-0.5">
                {opt.text}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
