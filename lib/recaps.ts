"use client";

import { getSupabase } from "./supabase";

export interface RecapPlayer {
  name: string;
  avatar: string;
  score: number;
  drinks: number;
  dares: number;
  correct?: number;
  wrong?: number;
}

export interface GameRecap {
  id: string;
  short_id: string;
  mode: "single_device" | "multiplayer";
  room_code: string | null;
  host_user_id: string | null;
  players: RecapPlayer[];
  rounds_played: number;
  packs: string[];
  mvp_name: string | null;
  drunkest_name: string | null;
  created_at: string;
}

function genShortId(): string {
  // 6-char url-safe ids, collision-unlikely at party-game scale.
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export async function saveRecap(opts: {
  mode: "single_device" | "multiplayer";
  players: RecapPlayer[];
  roundsPlayed: number;
  packs: string[];
  roomCode?: string | null;
  hostUserId?: string | null;
}): Promise<GameRecap | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const mvp = [...opts.players].sort(
    (a, b) => b.score - a.score || a.drinks - b.drinks
  )[0];
  const drunkest = [...opts.players].sort((a, b) => b.drinks - a.drinks)[0];

  const short_id = genShortId();
  const row = {
    short_id,
    mode: opts.mode,
    room_code: opts.roomCode ?? null,
    host_user_id: opts.hostUserId ?? null,
    players: opts.players,
    rounds_played: opts.roundsPlayed,
    packs: opts.packs,
    mvp_name: mvp?.name ?? null,
    drunkest_name: drunkest?.name ?? null,
  };

  const { data, error } = await sb
    .from("game_recaps")
    .insert(row)
    .select()
    .single();
  if (error) {
    console.error("[recap] save failed:", error.message);
    return null;
  }
  return data as GameRecap;
}

export async function getRecap(shortId: string): Promise<GameRecap | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb
    .from("game_recaps")
    .select("*")
    .eq("short_id", shortId.toUpperCase())
    .maybeSingle();
  return (data as GameRecap) ?? null;
}
