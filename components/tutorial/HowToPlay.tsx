"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const SEEN_KEY = "drinkup.tutorial.seen";

interface Step {
  emoji: string;
  title: string;
  body: string;
  glow: "pink" | "blue" | "green" | "gold" | "purple";
}

const STEPS: Step[] = [
  {
    emoji: "🎤",
    title: "Host or Join",
    body:
      "One phone hosts — that's the MC. Everyone else joins by scanning the QR or typing the 4-letter code.",
    glow: "pink",
  },
  {
    emoji: "🧠",
    title: "Answer Fast",
    body:
      "Trivia, Most-Likely-To, Dares, Would-You-Rathers. Fastest correct trivia answer gets bonus points.",
    glow: "blue",
  },
  {
    emoji: "🍺",
    title: "Drink Up",
    body:
      "Wrong answer? Drink. Picked in most-likely-to? Drink. Minority WYR? Drink. Know your limits.",
    glow: "pink",
  },
  {
    emoji: "📲",
    title: "Share The Chaos",
    body:
      "End of the night, you get a shareable recap — MVP, drunkest, leaderboard. One tap to IG Story or WhatsApp.",
    glow: "gold",
  },
];

export function HowToPlay({ autoShow = true }: { autoShow?: boolean }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!autoShow) return;
    if (typeof window === "undefined") return;
    const seen = localStorage.getItem(SEEN_KEY);
    if (!seen) {
      const t = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(t);
    }
  }, [autoShow]);

  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    setOpen(false);
    setStep(0);
  };

  return (
    <>
      <button
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        className="text-[10px] font-display uppercase tracking-widest text-white/40 hover:text-white/80"
      >
        How to play
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center px-4"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={close} />
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm"
            >
              <Card glow={STEPS[step].glow} className="p-6 flex flex-col items-center gap-4 text-center">
                <div className="flex items-center gap-1 mb-1">
                  {STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 rounded-full transition-all ${
                        i === step ? "bg-white w-6" : "bg-white/25 w-2"
                      }`}
                    />
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <div className="text-6xl">{STEPS[step].emoji}</div>
                    <h2 className="font-display text-2xl text-white">{STEPS[step].title}</h2>
                    <p className="text-white/70 text-sm">{STEPS[step].body}</p>
                  </motion.div>
                </AnimatePresence>

                <div className="w-full flex gap-2 mt-2">
                  {step > 0 && (
                    <Button variant="secondary" onClick={() => setStep((s) => s - 1)} fullWidth>
                      Back
                    </Button>
                  )}
                  {step < STEPS.length - 1 ? (
                    <Button onClick={() => setStep((s) => s + 1)} fullWidth glow>
                      Next
                    </Button>
                  ) : (
                    <Button onClick={close} fullWidth glow>
                      Got it 🍻
                    </Button>
                  )}
                </div>
                <button
                  onClick={close}
                  className="text-[10px] font-display uppercase tracking-widest text-white/40 hover:text-white/70"
                >
                  Skip
                </button>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
