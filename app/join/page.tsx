"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { SupabaseMissingBanner } from "@/components/host/SupabaseMissingBanner";
import { getRoomByCode, joinRoom, listPlayers } from "@/lib/realtime";
import { hasSupabase } from "@/lib/supabase";
import { getDeviceId, setRoomMemory, getRoomMemory } from "@/lib/device";
import { AVATARS, cn, randomAvatar } from "@/lib/utils";
import { normalizeCode } from "@/lib/roomCodes";

function JoinInner() {
  const router = useRouter();
  const params = useSearchParams();
  const preset = params.get("code") || "";

  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<"code" | "profile">(preset ? "profile" : "code");
  const [code, setCode] = useState(preset.toUpperCase().slice(0, 4));
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<string>(() => randomAvatar());
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    // prefill from memory if we've joined this room before
    if (code.length === 4) {
      const m = getRoomMemory(code);
      if (m.name) setName(m.name);
      if (m.avatar) setAvatar(m.avatar);
    }
  }, [code]);

  if (ready && !hasSupabase()) return <SupabaseMissingBanner />;

  const checkCode = async () => {
    setErr(null);
    const c = normalizeCode(code);
    if (c.length !== 4) {
      setErr("4-letter code only.");
      return;
    }
    setBusy(true);
    const room = await getRoomByCode(c);
    setBusy(false);
    if (!room) {
      setErr("No room with that code.");
      return;
    }
    if (room.status === "finished") {
      setErr("That game's already over.");
      return;
    }
    setCode(c);
    setStep("profile");
  };

  const handleJoin = async () => {
    setErr(null);
    if (!name.trim()) {
      setErr("Give yourself a name.");
      return;
    }
    setBusy(true);
    try {
      const room = await getRoomByCode(code);
      if (!room) {
        setErr("Room is gone.");
        setBusy(false);
        return;
      }
      // Capacity check: don't count the host toward the player cap.
      const existing = await listPlayers(room.id);
      const alreadyIn = existing.some((p) => p.device_id === getDeviceId());
      const nonHostCount = existing.filter((p) => !p.is_host).length;
      const cap = room.settings?.maxPlayers ?? 6;
      if (!alreadyIn && nonHostCount >= cap) {
        setErr(
          `Room is full (${cap} players). Host can upgrade to Party Pass for unlimited seats.`
        );
        setBusy(false);
        return;
      }
      const me = await joinRoom({
        roomId: room.id,
        deviceId: getDeviceId(),
        name: name.trim(),
        avatar,
        isHost: false,
      });
      setRoomMemory(code, {
        playerId: me.id,
        name: me.name,
        avatar: me.avatar,
        role: "player",
      });
      router.push(`/play/${code}`);
    } catch (e: any) {
      setErr(e.message || "Couldn't join.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh px-4 py-8 flex flex-col">
      <div className="max-w-md mx-auto w-full flex items-center justify-between mb-8">
        <Link href="/">
          <Button variant="ghost" size="sm">
            ← Home
          </Button>
        </Link>
        <Logo size="sm" />
        <div className="w-16" />
      </div>

      <div className="max-w-md mx-auto w-full flex-1 flex flex-col justify-center gap-6">
        {step === "code" ? (
          <>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl text-center text-white"
            >
              Enter Room Code
            </motion.h1>

            <Card glow="blue" className="p-6">
              <input
                value={code}
                onChange={(e) =>
                  setCode(normalizeCode(e.target.value).slice(0, 4))
                }
                onKeyDown={(e) => e.key === "Enter" && checkCode()}
                placeholder="YOLO"
                maxLength={4}
                autoFocus
                inputMode="text"
                autoCapitalize="characters"
                className="w-full text-center bg-transparent font-display text-6xl tracking-[0.4em] text-white placeholder-white/20 focus:outline-none py-2"
              />
            </Card>

            {err && (
              <p className="text-neon-pink text-center text-sm">{err}</p>
            )}

            <Button
              size="xl"
              glow={code.length === 4}
              fullWidth
              disabled={busy || code.length !== 4}
              onClick={checkCode}
            >
              {busy ? "Finding..." : "Continue →"}
            </Button>
          </>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <p className="text-xs font-display uppercase tracking-widest text-white/50 mb-1">
                Joining room
              </p>
              <p className="font-display text-5xl text-gradient">{code}</p>
            </motion.div>

            <Card glow="pink" className="p-5 flex flex-col gap-3">
              <div className="flex gap-2">
                <button onClick={() => setPicker((p) => !p)}>
                  <Avatar emoji={avatar} size="md" glow />
                </button>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                  placeholder="Your name..."
                  maxLength={16}
                  autoFocus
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
                          "text-2xl p-1.5 rounded-lg",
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

            {err && <p className="text-neon-pink text-center text-sm">{err}</p>}

            <Button
              size="xl"
              glow
              fullWidth
              disabled={busy || !name.trim()}
              onClick={handleJoin}
            >
              {busy ? "Joining..." : "Jump In 🎉"}
            </Button>
            <button
              onClick={() => setStep("code")}
              className="text-xs text-white/40 hover:text-white/70 font-body"
            >
              ← use a different code
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center text-white/60">Loading...</div>}>
      <JoinInner />
    </Suspense>
  );
}
