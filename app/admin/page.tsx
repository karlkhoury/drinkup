"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { UserChip } from "@/components/auth/UserChip";
import { AuthModal } from "@/components/auth/AuthModal";
import { useProfile } from "@/lib/auth";
import { Sparkline } from "@/components/admin/Sparkline";
import { formatPrice, PACKS } from "@/data/packs";

interface Stats {
  revenueDaily: { day: string; revenue_usd: number; purchases: number }[];
  gamesDaily: { day: string; games: number; rounds: number }[];
  packPopularity: { pack_slug: string; game_count: number }[];
  purchaseByPack: { pack_slug: string; purchases: number; revenue_usd: number }[];
  userCount: number;
  totalRevenueUsd: number;
}

export default function AdminPage() {
  const { profile, loading } = useProfile();
  const [authOpen, setAuthOpen] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !profile) return;
    fetch("/api/admin/stats")
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error || "Forbidden");
        return r.json();
      })
      .then(setStats)
      .catch((e) => setErr(e.message));
  }, [loading, profile?.id]);

  if (loading) {
    return <div className="min-h-dvh flex items-center justify-center text-white/60">Loading...</div>;
  }

  if (!profile) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="font-display text-2xl text-white">Admin access</h1>
        <Button onClick={() => setAuthOpen(true)}>Sign in</Button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-dvh px-4 py-6 pb-16">
      <div className="max-w-5xl mx-auto flex items-center justify-between mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            ← Home
          </Button>
        </Link>
        <Logo size="sm" />
        <UserChip />
      </div>

      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl text-gradient"
        >
          Admin
        </motion.h1>

        {err && (
          <Card glow="pink" className="p-4">
            <p className="text-neon-pink text-sm">{err}</p>
            <p className="text-white/40 text-xs mt-1">
              To grant access: set <code>ADMIN_EMAILS</code> in <code>.env.local</code> to a comma-separated list that includes <code>{profile.email}</code>, and ensure <code>SUPABASE_SERVICE_ROLE_KEY</code> is set.
            </p>
          </Card>
        )}

        {stats && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard label="Total revenue" value={`$${stats.totalRevenueUsd.toFixed(2)}`} color="gold" />
              <KpiCard label="Users" value={stats.userCount} color="blue" />
              <KpiCard
                label="Games (all time)"
                value={stats.gamesDaily.reduce((s, d) => s + d.games, 0)}
                color="purple"
              />
              <KpiCard
                label="Paid purchases"
                value={stats.revenueDaily.reduce((s, d) => s + d.purchases, 0)}
                color="green"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Card className="p-4">
                <h3 className="font-display text-sm text-white mb-2 uppercase tracking-wider">
                  Revenue · last 30 days
                </h3>
                <Sparkline
                  points={[...stats.revenueDaily].reverse().map((d) => d.revenue_usd)}
                  stroke="#FFB800"
                  fill="rgba(255,184,0,0.15)"
                />
              </Card>
              <Card className="p-4">
                <h3 className="font-display text-sm text-white mb-2 uppercase tracking-wider">
                  Games · last 30 days
                </h3>
                <Sparkline
                  points={[...stats.gamesDaily].reverse().map((d) => d.games)}
                  stroke="#00D4FF"
                  fill="rgba(0,212,255,0.15)"
                />
              </Card>
            </div>

            <Card className="p-4">
              <h3 className="font-display text-sm text-white mb-3 uppercase tracking-wider">
                Most-played packs
              </h3>
              <div className="flex flex-col gap-1">
                {stats.packPopularity.slice(0, 10).map((p) => {
                  const pack = PACKS.find((x) => x.slug === p.pack_slug);
                  return (
                    <div
                      key={p.pack_slug}
                      className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] border border-white/10"
                    >
                      <span className="text-xl">{pack?.emoji || "📦"}</span>
                      <span className="flex-1 font-display text-sm text-white">
                        {pack?.name || p.pack_slug}
                      </span>
                      <span className="text-sm text-neon-blue">
                        {p.game_count} games
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-display text-sm text-white mb-3 uppercase tracking-wider">
                Revenue by pack
              </h3>
              <div className="flex flex-col gap-1">
                {stats.purchaseByPack.map((p) => {
                  const pack = PACKS.find((x) => x.slug === p.pack_slug);
                  return (
                    <div
                      key={p.pack_slug}
                      className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] border border-white/10"
                    >
                      <span className="text-xl">{pack?.emoji || "💸"}</span>
                      <span className="flex-1 font-display text-sm text-white">
                        {pack?.name || p.pack_slug}
                      </span>
                      <span className="text-xs text-white/50">{p.purchases} sold</span>
                      <span className="text-sm text-neon-gold">
                        ${(p.revenue_usd || 0).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
                {stats.purchaseByPack.length === 0 && (
                  <div className="text-white/40 text-sm">No purchases yet.</div>
                )}
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: "pink" | "blue" | "green" | "gold" | "purple";
}) {
  const c = {
    pink: "text-neon-pink",
    blue: "text-neon-blue",
    green: "text-neon-green",
    gold: "text-neon-gold",
    purple: "text-neon-purple",
  }[color];
  return (
    <Card className="p-3">
      <div className={`font-display text-2xl ${c}`}>{value}</div>
      <div className="text-[10px] font-display uppercase tracking-widest text-white/50">
        {label}
      </div>
    </Card>
  );
}
