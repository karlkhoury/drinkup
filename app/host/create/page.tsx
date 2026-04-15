"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { createRoom, joinRoom, DEFAULT_SETTINGS } from "@/lib/realtime";
import { hasSupabase } from "@/lib/supabase";
import { getDeviceId, setRoomMemory } from "@/lib/device";
import { AVATARS, cn, randomAvatar } from "@/lib/utils";
import type { Difficulty, PackSlug } from "@/types/game";
import { SupabaseMissingBanner } from "@/components/host/SupabaseMissingBanner";
import { PackPicker } from "@/components/store/PackPicker";
import { UserChip } from "@/components/auth/UserChip";
import { useProfile } from "@/lib/auth";
import { maxPlayersFor, isSubscriber } from "@/lib/entitlements";

export default function HostCreatePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<string>(() => randomAvatar());
  const [packs, setPacksLocal] = useState<PackSlug[]>(DEFAULT_SETTINGS.packs);
  const { profile } = useProfile();
  const maxPlayers = maxPlayersFor(profile);
  const sub = isSubscriber(profile);
  const [difficulty, setDifficulty] = useState<Difficulty | "any">("any");
  const [rounds, setRounds] = useState(15);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);

  useEffect(() => setReady(true), []);

  if (ready && !hasSupabase()) return <SupabaseMissingBanner />;

  const togglePack = (slug: PackSlug) =>
    setPacksLocal((prev) =>
      prev.includes(slug)
        ? prev.length > 1
          ? prev.filter((x) => x !== slug)
          : prev
        : [...prev, slug]
    );

  const create = async () => {
    setErr(null);
    if (!name.trim()) {
      setErr("What's the MC's name?");
      return;
    }
    setBusy(true);
    try {
      const deviceId = getDeviceId();
      const room = await createRoom({
        hostDeviceId: deviceId,
        settings: {
          ...DEFAULT_SETTINGS,
          packs,
          difficulty,
          maxPlayers,
          hostIsSubscriber: sub,
        },
        totalRounds: rounds,
      });
      const me = await joinRoom({
        roomId: room.id,
        deviceId,
        name: name.trim(),
        avatar,
        isHost: true,
      });
      setRoomMemory(room.code, {
        playerId: me.id,
        name: me.name,
        avatar: me.avatar,
        role: "host",
      });
      router.push(`/host/${room.code}`);
    } catch (e: any) {
      setErr(e.message || "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh px-4 py-6 pb-28">
      <div className="max-w-md mx-auto flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              ← Back
            </Button>
          </Link>
          <h1 className="font-display text-xl text-white">Host a Room</h1>
          <UserChip />
        </div>

        <Card glow="pink" className="p-5 flex flex-col gap-3">
          <h2 className="font-display text-lg text-white">You're the MC</h2>
          <div className="flex gap-2">
            <button onClick={() => setPicker((p) => !p)}>
              <Avatar emoji={avatar} size="md" glow />
            </button>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name..."
              maxLength={16}
              className="flex-1 bg-white/5 border border-white/15 rounded-2xl px-4 text-white placeholder-white/30 focus:outline-none focus:border-neon-pink/60"
            />
          </div>
          {picker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-10 gap-1">
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      setAvatar(a);
                      setPicker(false);
                    }}
                    className={cn(
                      "text-2xl p-1.5 rounded-lg transition",
                      avatar === a
                        ? "bg-neon-pink/30 shadow-glow-pink"
                        : "bg-white/5 hover:bg-white/10"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg text-white">Question Packs</h2>
            <Link
              href="/store"
              className="text-[10px] font-display uppercase tracking-widest text-neon-gold hover:underline"
            >
              Store →
            </Link>
          </div>
          <PackPicker selected={packs} onToggle={togglePack} />
          <div className="mt-3 text-[10px] font-display uppercase tracking-widest text-white/40 text-center">
            {sub ? "👑 Party Pass · unlimited players" : `Free plan · max ${maxPlayers} players per room`}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-lg text-white mb-3">Difficulty</h2>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {(["any", "easy", "medium", "hard"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d as any)}
                className={cn(
                  "py-2 rounded-xl text-xs font-display uppercase tracking-wider border",
                  difficulty === d
                    ? "bg-neon-blue/20 border-neon-blue text-neon-blue shadow-glow-blue"
                    : "bg-white/[0.02] border-white/10 text-white/60"
                )}
              >
                {d}
              </button>
            ))}
          </div>
          <h2 className="font-display text-lg text-white mb-2">
            Rounds <span className="text-neon-gold">{rounds}</span>
          </h2>
          <input
            type="range"
            min={5}
            max={30}
            value={rounds}
            onChange={(e) => setRounds(parseInt(e.target.value))}
            className="w-full accent-neon-pink"
          />
        </Card>

        {err && (
          <p className="text-neon-pink text-sm font-body text-center">{err}</p>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-bg-deep via-bg-deep/95 to-transparent pt-8 z-20">
        <div className="max-w-md mx-auto">
          <Button
            onClick={create}
            size="xl"
            glow
            fullWidth
            disabled={busy || !name.trim()}
          >
            {busy ? "Creating..." : "Create Room 🎤"}
          </Button>
        </div>
      </div>
    </div>
  );
}
