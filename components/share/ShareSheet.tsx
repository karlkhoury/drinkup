"use client";

import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RecapCard } from "./RecapCard";
import type { RecapPlayer } from "@/lib/recaps";
import { SoundManager } from "@/lib/sounds";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  players: RecapPlayer[];
  roundsPlayed: number;
  shortId?: string;
  code?: string;
}

export function ShareSheet({
  open,
  onClose,
  players,
  roundsPlayed,
  shortId,
  code,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined" && shortId
      ? `${window.location.origin}/recap/${shortId}`
      : "";

  const renderBlob = async (): Promise<Blob | null> => {
    const el = cardRef.current;
    if (!el) return null;
    const canvas = await html2canvas(el, {
      backgroundColor: "#050014",
      scale: 2,
      useCORS: true,
      logging: false,
    });
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png", 0.95)
    );
  };

  const download = async () => {
    setBusy(true);
    try {
      const blob = await renderBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `drinkup-recap-${shortId || "game"}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const nativeShare = async () => {
    setBusy(true);
    try {
      const blob = await renderBlob();
      if (!blob) return;
      const file = new File([blob], "drinkup-recap.png", { type: "image/png" });
      const data: ShareData = {
        title: "DrinkUp recap",
        text: shareUrl ? `Our game recap 🍻 ${shareUrl}` : "Our DrinkUp recap 🍻",
        url: shareUrl || undefined,
        files: [file] as any,
      };
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        (navigator as any).canShare?.(data)
      ) {
        await navigator.share(data);
      } else {
        // fallback: download + copy link
        await download();
        if (shareUrl) {
          await navigator.clipboard?.writeText(shareUrl).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }
      }
    } catch (e) {
      // user cancelled or no API — no-op
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard?.writeText(shareUrl).catch(() => {});
    SoundManager.playTap();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4 overflow-y-auto py-8"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm"
          >
            <Card glow="gold" className="p-5 flex flex-col gap-4 items-center">
              <div className="text-center">
                <h2 className="font-display text-2xl text-white">Share the Recap</h2>
                <p className="text-xs text-white/50 mt-1">
                  IG Story, WhatsApp, wherever the shame lives
                </p>
              </div>

              <div
                className="w-full flex justify-center"
                style={{ transform: "scale(0.72)", transformOrigin: "top center", height: 480 }}
              >
                <RecapCard
                  ref={cardRef}
                  players={players}
                  roundsPlayed={roundsPlayed}
                  code={code}
                  shortId={shortId}
                />
              </div>

              <div className="w-full flex flex-col gap-2">
                <Button onClick={nativeShare} size="lg" glow fullWidth disabled={busy}>
                  {busy ? "Rendering..." : "📲 Share Image"}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={download} disabled={busy}>
                    Download
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={copyLink}
                    disabled={!shareUrl}
                  >
                    {copied ? "Copied ✓" : "Copy link"}
                  </Button>
                </div>
                {shareUrl && (
                  <div
                    className={cn(
                      "text-[10px] font-mono text-center break-all",
                      "text-white/40 border border-white/10 rounded-xl p-2 bg-white/[0.03]"
                    )}
                  >
                    {shareUrl}
                  </div>
                )}
                <Button variant="ghost" onClick={onClose} fullWidth>
                  Close
                </Button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
