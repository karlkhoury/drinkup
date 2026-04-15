"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { UserChip } from "@/components/auth/UserChip";
import { AuthModal } from "@/components/auth/AuthModal";
import { useProfile, signOut } from "@/lib/auth";
import { isSubscriber, ownsPack } from "@/lib/entitlements";
import { PACKS, formatPrice } from "@/data/packs";
import { hasSupabase } from "@/lib/supabase";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, loading } = useProfile();
  const [authOpen, setAuthOpen] = useState(false);
  const sub = isSubscriber(profile);

  if (!hasSupabase()) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-white/60">
        Supabase not configured.
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-dvh flex items-center justify-center text-white/60">Loading...</div>;
  }

  if (!profile) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4 text-center">
        <Logo size="sm" />
        <p className="text-white/70">Sign in to see your packs and plan.</p>
        <Button onClick={() => setAuthOpen(true)}>Sign in</Button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  const owned = PACKS.filter((p) => ownsPack(profile, p.slug));
  const notOwned = PACKS.filter((p) => !ownsPack(profile, p.slug));

  return (
    <div className="min-h-dvh px-4 py-6 pb-16">
      <div className="max-w-2xl mx-auto flex items-center justify-between mb-6">
        <Link href="/"><Button variant="ghost" size="sm">← Home</Button></Link>
        <Logo size="sm" />
        <UserChip />
      </div>

      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        <Card glow={sub ? "gold" : "purple"} className="p-5 flex items-center gap-4">
          <div className={`text-5xl ${sub ? "drop-shadow-[0_0_14px_rgba(255,184,0,0.55)]" : ""}`}>
            {sub ? "👑" : "🎉"}
          </div>
          <div className="flex-1">
            <div className="text-xs font-display uppercase tracking-widest text-white/50">
              Signed in as
            </div>
            <div className="font-display text-xl text-white">{profile.display_name || profile.email}</div>
            <div className="text-sm text-white/60 mt-1">
              {sub ? "Party Pass · active" : "Free plan"}
              {sub && profile.subscription_ends_at && (
                <span className="text-white/40"> · renews {new Date(profile.subscription_ends_at).toLocaleDateString()}</span>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Owned ({owned.length})</h2>
          {owned.length === 0 ? (
            <p className="text-white/40 text-sm">Free pack only for now.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {owned.map((p) => (
                <div
                  key={p.slug}
                  className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-xl p-2"
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="flex-1 font-display text-xs uppercase tracking-wider text-white">
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {notOwned.length > 0 && (
          <Card className="p-5">
            <h2 className="font-display text-lg text-white mb-3">Unlock more</h2>
            <div className="flex flex-col gap-2">
              {notOwned.map((p) => (
                <Link
                  key={p.slug}
                  href="/store"
                  className="flex items-center gap-3 bg-white/[0.03] border border-white/10 rounded-xl p-3 hover:border-neon-gold/40"
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <div className="flex-1">
                    <div className="font-display text-sm text-white">{p.name}</div>
                    <div className="text-xs text-white/50">{p.description}</div>
                  </div>
                  <div className="font-display text-sm text-neon-gold">
                    {formatPrice(p.priceCents)}
                    {p.isSubscription && <span className="text-[10px]">/mo</span>}
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}

        <div className="flex gap-2">
          <Link href="/create" className="flex-1">
            <Button fullWidth variant="secondary" disabled={!sub}>
              {sub ? "Create custom pack" : "🔒 Custom packs (Pro)"}
            </Button>
          </Link>
          <Button
            variant="ghost"
            onClick={async () => {
              await signOut();
              router.push("/");
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
