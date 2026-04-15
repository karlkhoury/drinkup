"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useProfile } from "@/lib/auth";
import { isAdFree } from "@/lib/entitlements";

/**
 * Rewarded ad component. In production, wire this to Google Ad Manager's
 * rewarded ad flow via the GPT library, or AdSense H5 rewarded ads. The
 * client ID is read from NEXT_PUBLIC_ADSENSE_CLIENT.
 *
 * For now we show a branded "watching ad" modal with a countdown so the UX
 * is in place — you can replace the inner render with the real ad once your
 * publisher account is approved. Subscribers (Party Pass) never see ads.
 */

interface Props {
  open: boolean;
  onClose: () => void;
  onReward: () => void;
  reason: string; // e.g. "Watch an ad to unlock 5 bonus questions"
  durationSec?: number;
}

export function RewardedAd({ open, onClose, onReward, reason, durationSec = 5 }: Props) {
  const { profile } = useProfile();
  const [secondsLeft, setSecondsLeft] = useState(durationSec);
  const adFree = isAdFree(profile);

  useEffect(() => {
    if (!open) return;
    // Ad-free users: instantly resolve. We keep the prop shape the same so
    // callers don't need to branch.
    if (adFree) {
      onReward();
      onClose();
      return;
    }
    setSecondsLeft(durationSec);
    const iv = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(iv);
          onReward();
          onClose();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [open, adFree, durationSec, onReward, onClose]);

  if (adFree) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center px-4"
        >
          <div className="absolute inset-0 bg-black/80" />
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm"
          >
            <Card glow="gold" className="p-6 flex flex-col items-center gap-4 text-center">
              <div className="text-5xl">📺</div>
              <p className="text-sm text-white/70">{reason}</p>
              <div className="flex flex-col items-center gap-2">
                <div className="font-display text-6xl text-gradient">
                  {secondsLeft}
                </div>
                <div className="text-[10px] font-display uppercase tracking-widest text-white/40">
                  {process.env.NEXT_PUBLIC_ADSENSE_CLIENT
                    ? "Ad loading..."
                    : "Stubbed ad — hook up AdSense to go live"}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                Skip (no reward)
              </Button>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
