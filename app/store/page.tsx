"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { PACKS } from "@/data/packs";
import type { PackSlug } from "@/types/game";
import { useProfile } from "@/lib/auth";
import { ownsPack, isSubscriber } from "@/lib/entitlements";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { PackCard } from "@/components/store/PackCard";
import { PackPreview } from "@/components/store/PackPreview";
import { AuthModal } from "@/components/auth/AuthModal";
import { UserChip } from "@/components/auth/UserChip";
import { Card } from "@/components/ui/Card";

function StoreInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { profile, loading } = useProfile();
  const [preview, setPreview] = useState<PackSlug | null>(null);
  const [busy, setBusy] = useState<PackSlug | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingBuy, setPendingBuy] = useState<PackSlug | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cancelled = params.get("cancelled");
  useEffect(() => {
    if (cancelled) setError("Checkout cancelled. No charge made.");
  }, [cancelled]);

  const sub = isSubscriber(profile);

  const buy = async (slug: PackSlug) => {
    setError(null);
    if (!profile) {
      setPendingBuy(slug);
      setAuthOpen(true);
      return;
    }
    setBusy(slug);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (e: any) {
      setError(e.message);
      setBusy(null);
    }
  };

  return (
    <div className="min-h-dvh px-4 py-6 pb-20">
      <div className="max-w-5xl mx-auto flex items-center justify-between mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            ← Home
          </Button>
        </Link>
        <Logo size="sm" />
        <UserChip />
      </div>

      <div className="max-w-5xl mx-auto flex flex-col gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="font-display text-4xl sm:text-5xl text-gradient">
            Pack Store
          </h1>
          <p className="text-white/60 mt-2">
            More questions. More chaos. No ads for subscribers.
          </p>
        </motion.div>

        {sub && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto w-full"
          >
            <Card glow="gold" className="p-3 text-center">
              <span className="text-neon-gold font-display text-sm uppercase tracking-wider">
                👑 Party Pass active — every pack unlocked
              </span>
            </Card>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-md mx-auto w-full"
          >
            <Card glow="pink" className="p-3 text-center">
              <span className="text-neon-pink text-sm">{error}</span>
            </Card>
          </motion.div>
        )}
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PACKS.map((p) => (
          <PackCard
            key={p.slug}
            pack={p}
            owned={ownsPack(profile, p.slug)}
            busy={busy === p.slug}
            onBuy={buy}
            onPreview={(s) => setPreview(s)}
          />
        ))}
      </div>

      <PackPreview
        slug={preview}
        owned={preview ? ownsPack(profile, preview) : false}
        onClose={() => setPreview(null)}
        onBuy={buy}
        busy={!!busy}
      />

      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingBuy(null);
        }}
        title="Sign in to buy"
        subtitle="One-time purchase — yours forever"
        onSuccess={() => {
          setAuthOpen(false);
          if (pendingBuy) buy(pendingBuy);
        }}
      />
    </div>
  );
}

export default function StorePage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center text-white/60">Loading store...</div>}>
      <StoreInner />
    </Suspense>
  );
}
