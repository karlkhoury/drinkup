"use client";

import { motion, AnimatePresence } from "framer-motion";

interface Props {
  show: boolean;
  sips?: number;
  label?: string;
  variant?: "drink" | "correct" | "wrong" | "dare";
}

export function DrinkAnimation({ show, sips = 1, label, variant = "drink" }: Props) {
  const text =
    label ??
    {
      drink: `DRINK${sips > 1 ? ` ${sips}x` : ""}! 🍺`,
      correct: "CORRECT! ✨",
      wrong: "WRONG! 💥",
      dare: "NICE! 🔥",
    }[variant];

  const color = {
    drink: "text-neon-pink drop-shadow-[0_0_40px_rgba(255,45,120,0.95)]",
    correct: "text-neon-green drop-shadow-[0_0_40px_rgba(57,255,20,0.95)]",
    wrong: "text-neon-pink drop-shadow-[0_0_40px_rgba(255,45,120,0.95)]",
    dare: "text-neon-gold drop-shadow-[0_0_40px_rgba(255,184,0,0.95)]",
  }[variant];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: variant === "wrong" ? 0.5 : 0.35 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 ${
              variant === "wrong" ? "bg-red-600/30" : "bg-black/60"
            }`}
          />
          <motion.div
            initial={{ scale: 0.3, rotate: -6, opacity: 0 }}
            animate={{ scale: [0.3, 1.2, 1], rotate: [-6, 3, 0], opacity: 1 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            className="relative"
          >
            <h1
              className={`font-display text-7xl sm:text-9xl uppercase tracking-wider ${color}`}
              style={{ WebkitTextStroke: "2px rgba(255,255,255,0.2)" }}
            >
              {text}
            </h1>
            {variant === "drink" && (
              <div className="absolute inset-x-0 -bottom-8 flex justify-center gap-3">
                {Array.from({ length: Math.min(sips, 5) }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: -40, opacity: 0 }}
                    animate={{ y: 40, opacity: [0, 1, 0] }}
                    transition={{
                      duration: 1.2,
                      delay: 0.15 + i * 0.08,
                      ease: "easeIn",
                    }}
                    className="w-2 h-10 rounded-full bg-neon-pink/80 shadow-glow-pink"
                  />
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
