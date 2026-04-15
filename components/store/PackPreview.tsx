"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { QUESTIONS } from "@/data/questions";
import { getPack, formatPrice } from "@/data/packs";
import type { PackSlug } from "@/types/game";
import { shuffle } from "@/lib/utils";
import { useMemo } from "react";

interface Props {
  slug: PackSlug | null;
  owned: boolean;
  onClose: () => void;
  onBuy: (slug: PackSlug) => void;
  busy?: boolean;
}

export function PackPreview({ slug, owned, onClose, onBuy, busy }: Props) {
  const pack = slug ? getPack(slug) : null;

  const samples = useMemo(() => {
    if (!slug) return [];
    return shuffle(QUESTIONS.filter((q) => q.pack === slug)).slice(0, 4);
  }, [slug]);

  return (
    <AnimatePresence>
      {pack && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center px-4"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.9, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="relative w-full max-w-lg max-h-[85dvh] overflow-y-auto no-scrollbar"
          >
            <Card glow={pack.glow} className="p-6 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="text-5xl">{pack.emoji}</div>
                <div className="flex-1">
                  <h2 className="font-display text-2xl text-white">
                    {pack.name}
                  </h2>
                  <p className="text-sm text-white/60 mt-1">{pack.description}</p>
                </div>
                <button
                  onClick={onClose}
                  className="text-white/40 hover:text-white text-xl"
                >
                  ✕
                </button>
              </div>

              <div>
                <div className="text-xs font-display uppercase tracking-widest text-white/50 mb-2">
                  Sample questions
                </div>
                <div className="flex flex-col gap-2">
                  {samples.map((q, i) => {
                    // Blur the last one for locked packs — tease them.
                    const blurred = !owned && !pack.isFree && i === samples.length - 1;
                    return (
                      <div
                        key={q.id}
                        className="relative p-3 rounded-2xl border border-white/10 bg-white/[0.04]"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <CategoryBadge category={q.category} />
                        </div>
                        <p
                          className={`text-sm text-white whitespace-pre-line ${
                            blurred ? "blur-sm select-none" : ""
                          }`}
                        >
                          {q.text}
                        </p>
                        {blurred && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="font-display text-xs uppercase tracking-widest text-white bg-black/60 px-3 py-1 rounded-full">
                              🔒 Unlock to see
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {!owned && !pack.isFree && (
                <Button
                  size="lg"
                  glow
                  fullWidth
                  onClick={() => onBuy(pack.slug)}
                  disabled={busy}
                  variant={pack.isSubscription ? "gold" : "primary"}
                >
                  {busy
                    ? "..."
                    : pack.isSubscription
                      ? `Start Party Pass — ${formatPrice(pack.priceCents)}/mo`
                      : `Buy for ${formatPrice(pack.priceCents)}`}
                </Button>
              )}
              {owned && (
                <Button variant="secondary" fullWidth onClick={onClose}>
                  Got it
                </Button>
              )}
              {pack.isFree && (
                <Button variant="secondary" fullWidth onClick={onClose}>
                  Close
                </Button>
              )}
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
