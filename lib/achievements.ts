"use client";

import { getSupabase } from "./supabase";
import { getDeviceId } from "./device";
import type { Player } from "@/types/game";

export interface Achievement {
  slug: string;
  title: string;
  description: string;
  emoji: string;
  glow: "pink" | "blue" | "green" | "gold" | "purple";
}

export const ACHIEVEMENTS: Achievement[] = [
  { slug: "first_game",  title: "First Round",      description: "Played your first DrinkUp game", emoji: "🎉", glow: "green" },
  { slug: "games_10",    title: "Regular",          description: "Played 10 games",               emoji: "📅", glow: "blue" },
  { slug: "games_50",    title: "Legend",           description: "Played 50 games",               emoji: "🏆", glow: "gold" },
  { slug: "correct_50",  title: "Big Brain",        description: "Got 50 trivia questions right", emoji: "🧠", glow: "blue" },
  { slug: "correct_200", title: "Encyclopedia",     description: "Got 200 trivia questions right", emoji: "📚", glow: "purple" },
  { slug: "drinks_25",   title: "Dedicated",        description: "Took 25 sips (claimed)",        emoji: "🍺", glow: "pink" },
  { slug: "drinks_100",  title: "Full Commitment",  description: "Took 100 sips (claimed)",       emoji: "🍻", glow: "pink" },
  { slug: "dares_10",    title: "Brave Soul",       description: "Completed 10 dares",            emoji: "🔥", glow: "gold" },
  { slug: "mvp",         title: "MVP",              description: "Won a game",                    emoji: "👑", glow: "gold" },
  { slug: "spicy_survivor", title: "Spicy Survivor", description: "Played through a Spicy pack round", emoji: "🌶️", glow: "pink" },
  { slug: "host_hero",   title: "Host with the Most", description: "Hosted a multiplayer room",    emoji: "🎤", glow: "purple" },
  { slug: "purchase",    title: "Patron",           description: "Bought your first pack",        emoji: "💳", glow: "green" },
  { slug: "party_pass",  title: "Royal Status",     description: "Unlocked Party Pass",           emoji: "👑", glow: "gold" },
];

const LOCAL_KEY = "drinkup.achievements";
const COUNTERS_KEY = "drinkup.counters";

interface Counters {
  gamesPlayed: number;
  correctAnswers: number;
  drinksTaken: number;
  daresCompleted: number;
  wins: number;
}

const defaultCounters: Counters = {
  gamesPlayed: 0,
  correctAnswers: 0,
  drinksTaken: 0,
  daresCompleted: 0,
  wins: 0,
};

export function loadCounters(): Counters {
  if (typeof window === "undefined") return defaultCounters;
  try {
    return { ...defaultCounters, ...JSON.parse(localStorage.getItem(COUNTERS_KEY) || "{}") };
  } catch {
    return defaultCounters;
  }
}

function saveCounters(c: Counters) {
  if (typeof window === "undefined") return;
  localStorage.setItem(COUNTERS_KEY, JSON.stringify(c));
}

export function loadLocalUnlocked(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    return new Set(JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveLocalUnlocked(s: Set<string>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_KEY, JSON.stringify([...s]));
}

async function persistUnlock(slug: string) {
  const sb = getSupabase();
  if (!sb) return;
  try {
    const { data: session } = await sb.auth.getSession();
    await sb.from("achievements_unlocked").insert({
      user_id: session?.session?.user?.id || null,
      device_id: getDeviceId(),
      slug,
    });
  } catch {
    // ignored — local still holds the unlock
  }
}

// Record achievements; returns any newly unlocked ones so callers can show a toast.
export function unlockIf(slugs: string[]): Achievement[] {
  const cur = loadLocalUnlocked();
  const newly: Achievement[] = [];
  for (const slug of slugs) {
    if (cur.has(slug)) continue;
    const def = ACHIEVEMENTS.find((a) => a.slug === slug);
    if (!def) continue;
    cur.add(slug);
    newly.push(def);
    void persistUnlock(slug);
  }
  if (newly.length) saveLocalUnlocked(cur);
  return newly;
}

// Increment counters from a finished game and check thresholds.
export function recordGameFinished(opts: {
  players: Pick<Player, "name" | "correct" | "drinks" | "dares">[];
  mvpName?: string | null;
  includedPacks?: string[];
  isHost?: boolean;
}): Achievement[] {
  const c = loadCounters();
  const totalCorrect = opts.players.reduce((s, p) => s + (p.correct || 0), 0);
  const totalDrinks = opts.players.reduce((s, p) => s + (p.drinks || 0), 0);
  const totalDares = opts.players.reduce((s, p) => s + (p.dares || 0), 0);
  const next: Counters = {
    gamesPlayed: c.gamesPlayed + 1,
    correctAnswers: c.correctAnswers + totalCorrect,
    drinksTaken: c.drinksTaken + totalDrinks,
    daresCompleted: c.daresCompleted + totalDares,
    wins: c.wins + (opts.mvpName ? 1 : 0),
  };
  saveCounters(next);

  const triggers: string[] = [];
  if (next.gamesPlayed >= 1) triggers.push("first_game");
  if (next.gamesPlayed >= 10) triggers.push("games_10");
  if (next.gamesPlayed >= 50) triggers.push("games_50");
  if (next.correctAnswers >= 50) triggers.push("correct_50");
  if (next.correctAnswers >= 200) triggers.push("correct_200");
  if (next.drinksTaken >= 25) triggers.push("drinks_25");
  if (next.drinksTaken >= 100) triggers.push("drinks_100");
  if (next.daresCompleted >= 10) triggers.push("dares_10");
  if (next.wins >= 1) triggers.push("mvp");
  if ((opts.includedPacks || []).includes("spicy_af")) triggers.push("spicy_survivor");
  if (opts.isHost) triggers.push("host_hero");

  return unlockIf(triggers);
}

export function recordPurchase(isSubscription: boolean): Achievement[] {
  const triggers = ["purchase"];
  if (isSubscription) triggers.push("party_pass");
  return unlockIf(triggers);
}
