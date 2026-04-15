"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Pack } from "@/data/packs";
import { formatPrice } from "@/data/packs";
import { cn } from "@/lib/utils";
import { countByPack } from "@/data/questions";
import type { PackSlug } from "@/types/game";

interface Props {
  pack: Pack;
  owned: boolean;
  onBuy: (slug: PackSlug) => void;
  onPreview?: (slug: PackSlug) => void;
  busy?: boolean;
}

export function PackCard({ pack, owned, onBuy, onPreview, busy }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], ["10deg", "-10deg"]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], ["-10deg", "10deg"]), { stiffness: 200, damping: 20 });
  const [hover, setHover] = useState(false);

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHover(false);
  };

  const count = countByPack(pack.slug);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: 900,
      }}
      className="relative"
    >
      <Card
        glow={owned ? "green" : pack.glow}
        className="p-5 flex flex-col gap-3 min-h-[260px] relative overflow-hidden"
      >
        {/* shine effect on hover */}
        <motion.div
          animate={{
            opacity: hover ? 0.3 : 0,
            x: hover ? "100%" : "-100%",
          }}
          transition={{ duration: 0.8 }}
          className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none"
          style={{ filter: "blur(30px)" }}
        />

        {/* OWNED badge */}
        {owned && (
          <div className="absolute top-3 right-3 bg-neon-green/90 text-black px-2 py-0.5 rounded-full text-[10px] font-display uppercase tracking-wider shadow-glow-green">
            ✓ Owned
          </div>
        )}
        {pack.isSubscription && !owned && (
          <div className="absolute top-3 right-3 bg-neon-gold/90 text-black px-2 py-0.5 rounded-full text-[10px] font-display uppercase tracking-wider shadow-glow-gold">
            👑 SUB
          </div>
        )}

        <div style={{ transform: "translateZ(30px)" }}>
          <div className="text-5xl mb-2">{pack.emoji}</div>
          <h3 className="font-display text-xl text-white leading-tight">
            {pack.name}
          </h3>
        </div>

        <p className="text-sm text-white/60 flex-1" style={{ transform: "translateZ(20px)" }}>
          {pack.description}
        </p>

        <div className="flex items-center justify-between pt-1" style={{ transform: "translateZ(25px)" }}>
          <div className="flex flex-col">
            <span className="font-display text-2xl text-white">
              {formatPrice(pack.priceCents)}
              {pack.isSubscription && (
                <span className="text-xs text-white/50">/mo</span>
              )}
            </span>
            {pack.advertisedCount > 0 && (
              <span className="text-[10px] font-display uppercase tracking-wider text-white/40">
                {count > 0 ? `${count}` : pack.advertisedCount}+ questions
              </span>
            )}
          </div>

          {owned ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPreview?.(pack.slug)}
            >
              Preview
            </Button>
          ) : pack.isFree ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPreview?.(pack.slug)}
            >
              Play
            </Button>
          ) : (
            <Button
              variant={pack.isSubscription ? "gold" : "primary"}
              size="sm"
              onClick={() => onBuy(pack.slug)}
              disabled={busy}
              glow
            >
              {busy ? "..." : pack.isSubscription ? "Go Pro" : "Buy"}
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
