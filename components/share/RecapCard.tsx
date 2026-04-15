"use client";

import { forwardRef } from "react";
import type { RecapPlayer } from "@/lib/recaps";
import { cn } from "@/lib/utils";

interface Props {
  players: RecapPlayer[];
  roundsPlayed: number;
  code?: string;
  shortId?: string;
  className?: string;
}

// Designed at 1080x1920 aspect inside a 9:16 container (Instagram Story / WhatsApp).
// Rendered as plain DOM so html2canvas can snapshot it cleanly.
export const RecapCard = forwardRef<HTMLDivElement, Props>(
  ({ players, roundsPlayed, code, shortId, className }, ref) => {
    const sorted = [...players].sort(
      (a, b) => b.score - a.score || a.drinks - b.drinks
    );
    const mvp = sorted[0];
    const drunkest = [...players].sort((a, b) => b.drinks - a.drinks)[0];
    const totalSips = players.reduce((s, p) => s + p.drinks, 0);
    const totalCorrect = players.reduce((s, p) => s + (p.correct || 0), 0);

    return (
      <div
        ref={ref}
        className={cn(
          "relative w-[360px] h-[640px] overflow-hidden rounded-3xl",
          "bg-[#050014] text-white",
          className
        )}
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 20% 0%, rgba(177,78,255,0.35), transparent 55%), radial-gradient(ellipse at 80% 100%, rgba(0,212,255,0.25), transparent 55%), radial-gradient(ellipse at 50% 50%, rgba(255,45,120,0.22), transparent 65%), #050014",
        }}
      >
        {/* border glow */}
        <div className="absolute inset-0 rounded-3xl border border-white/10 pointer-events-none" />

        <div className="relative z-10 h-full flex flex-col p-6">
          {/* header */}
          <div className="flex items-center justify-between">
            <div
              className="font-display text-3xl"
              style={{
                backgroundImage: "linear-gradient(90deg,#FF2D78,#B14EFF,#00D4FF)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              DRINK🍻UP
            </div>
            {code && (
              <div className="text-[10px] font-display uppercase tracking-widest text-white/50">
                Room {code}
              </div>
            )}
          </div>

          <div className="mt-2 text-[11px] font-display uppercase tracking-widest text-white/50">
            Game Recap
          </div>

          {/* MVP */}
          {mvp && (
            <div
              className="mt-4 p-4 rounded-2xl border border-[#FFB800]/40"
              style={{
                boxShadow: "0 0 28px rgba(255,184,0,0.35)",
                background: "linear-gradient(135deg, rgba(255,184,0,0.1), rgba(255,184,0,0.02))",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="text-4xl">👑</div>
                <div className="flex-1">
                  <div className="text-[10px] font-display uppercase tracking-widest text-[#FFB800]">
                    Champion
                  </div>
                  <div className="font-display text-2xl">{mvp.name}</div>
                  <div className="text-[11px] text-white/60">
                    {mvp.score} pts · {mvp.drinks} 🍺
                  </div>
                </div>
                <div className="text-3xl">{mvp.avatar}</div>
              </div>
            </div>
          )}

          {/* Drunkest */}
          {drunkest && drunkest.drinks > 0 && (
            <div
              className="mt-2 p-3 rounded-2xl border border-[#FF2D78]/40"
              style={{
                boxShadow: "0 0 20px rgba(255,45,120,0.25)",
                background: "linear-gradient(135deg, rgba(255,45,120,0.08), rgba(255,45,120,0.02))",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="text-3xl">🍺</div>
                <div className="flex-1">
                  <div className="text-[10px] font-display uppercase tracking-widest text-[#FF2D78]">
                    Drunkest
                  </div>
                  <div className="font-display text-lg">
                    {drunkest.name} · {drunkest.drinks} sips
                  </div>
                </div>
                <div className="text-2xl">{drunkest.avatar}</div>
              </div>
            </div>
          )}

          {/* Leaderboard */}
          <div className="mt-3 flex-1 overflow-hidden">
            <div className="text-[10px] font-display uppercase tracking-widest text-white/50 mb-2">
              Leaderboard
            </div>
            <div className="flex flex-col gap-1">
              {sorted.slice(0, 8).map((p, i) => (
                <div
                  key={p.name}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-xl border",
                    i === 0
                      ? "bg-white/[0.06] border-[#FFB800]/40"
                      : "bg-white/[0.03] border-white/10"
                  )}
                >
                  <div className="w-5 text-center font-display text-[11px] text-white/60">
                    {i + 1}
                  </div>
                  <div className="text-xl">{p.avatar}</div>
                  <div className="flex-1 font-display text-[13px] truncate">
                    {p.name}
                  </div>
                  <div className="text-[11px] text-[#00D4FF]">{p.score}</div>
                  <div className="text-[11px] text-[#FF2D78]">🍺{p.drinks}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Rounds" value={roundsPlayed} color="#B14EFF" />
            <Stat label="Sips" value={totalSips} color="#FF2D78" />
            <Stat label="Correct" value={totalCorrect} color="#39FF14" />
          </div>

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between">
            <div className="text-[10px] font-display uppercase tracking-widest text-white/40">
              drinkup · {players.length} players
            </div>
            {shortId && (
              <div className="text-[10px] font-mono text-white/30">
                /recap/{shortId}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);
RecapCard.displayName = "RecapCard";

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2 text-center">
      <div className="font-display text-lg" style={{ color }}>
        {value}
      </div>
      <div className="text-[9px] font-display uppercase tracking-widest text-white/50">
        {label}
      </div>
    </div>
  );
}
