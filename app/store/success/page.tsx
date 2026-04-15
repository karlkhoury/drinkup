"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { SoundManager } from "@/lib/sounds";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");

  useEffect(() => {
    SoundManager.playWin();
    try {
      const colors = ["#FF2D78", "#00D4FF", "#39FF14", "#FFB800", "#B14EFF"];
      const end = Date.now() + 2000;
      const frame = () => {
        confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    } catch {}
  }, []);

  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 18 }}
      >
        <Card glow="gold" className="p-8 max-w-md flex flex-col items-center gap-4 text-center">
          <Logo size="sm" />
          <div className="text-7xl">🎉</div>
          <h1 className="font-display text-4xl text-gradient">You're in!</h1>
          <p className="text-white/70">
            Your pack is unlocked. It may take a few seconds to appear in your profile
            while we finalize the purchase.
          </p>
          <div className="flex flex-col gap-2 w-full">
            <Link href="/host/create" className="w-full">
              <Button size="lg" glow fullWidth>
                Start a Room with It 🎤
              </Button>
            </Link>
            <Link href="/store" className="w-full">
              <Button variant="secondary" fullWidth>
                Back to store
              </Button>
            </Link>
            <Link href="/" className="w-full">
              <Button variant="ghost" fullWidth>
                Home
              </Button>
            </Link>
          </div>
          {sessionId && (
            <p className="text-[10px] text-white/30 font-mono break-all">
              {sessionId}
            </p>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center text-white/60">Loading...</div>}>
      <SuccessInner />
    </Suspense>
  );
}
