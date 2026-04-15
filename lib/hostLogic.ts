"use client";

import type { Question } from "@/types/game";
import type {
  RoomRow,
  RoomPlayerRow,
  RoundAnswerRow,
  RoomSettings,
} from "@/types/multiplayer";
import { QUESTIONS } from "@/data/questions";
import { pick, shuffle } from "./utils";
import {
  applyRoundResults,
  broadcastQuestion,
  endRoom,
  setRoundStatus,
  submitAnswer,
  updateRoom,
} from "./realtime";

// Pick the next question based on room settings, excluding already-asked IDs.
export function pickNextQuestion(
  settings: RoomSettings,
  askedIds: Set<string>
): Question | null {
  const packs = new Set(settings.packs ?? ["party_classics"]);
  let pool = QUESTIONS.filter((q) => packs.has(q.pack)).filter(
    (q) => !askedIds.has(q.id)
  );

  if (settings.difficulty !== "any") {
    const filtered = pool.filter((q) => q.difficulty === settings.difficulty);
    if (filtered.length > 5) pool = filtered;
  }
  if (pool.length === 0) {
    pool = QUESTIONS.filter((q) => packs.has(q.pack));
  }
  return pick(shuffle(pool)) ?? null;
}

// Compute score/drink deltas for a revealed round.
// Returns deltas keyed by player id.
export function computeRoundDeltas(opts: {
  room: RoomRow;
  players: RoomPlayerRow[];
  answers: RoundAnswerRow[];
  targetPlayerId?: string; // for most_likely: who the host picked
}): { playerId: string; deltaScore?: number; deltaDrinks?: number; deltaDares?: number }[] {
  const q = opts.room.current_question;
  if (!q) return [];

  const drinkMult = opts.room.settings.doubleDrinks ? 2 : 1;
  const penalty = (q.drink_penalty || 1) * drinkMult;
  const speedBonus = !!opts.room.settings.speedBonus;
  const out: Record<
    string,
    { deltaScore: number; deltaDrinks: number; deltaDares: number }
  > = {};
  const ensure = (id: string) => {
    if (!out[id]) out[id] = { deltaScore: 0, deltaDrinks: 0, deltaDares: 0 };
    return out[id];
  };

  if (q.type === "trivia") {
    // Correct = +10, +speed bonus (0–10 scaled by response time, fastest = 10)
    const correctAnswers = opts.answers.filter((a) => a.is_correct);
    if (correctAnswers.length && speedBonus) {
      const times = correctAnswers
        .map((a) => a.response_ms ?? 15000)
        .sort((a, b) => a - b);
      const min = times[0];
      const max = times[times.length - 1];
      const span = Math.max(1, max - min);
      correctAnswers.forEach((a) => {
        const bonus = Math.round(
          10 * (1 - (((a.response_ms ?? 15000) - min) / span))
        );
        ensure(a.player_id).deltaScore += 10 + bonus;
      });
    } else {
      correctAnswers.forEach((a) => (ensure(a.player_id).deltaScore += 10));
    }
    // Wrong or unanswered = drink
    const answeredIds = new Set(opts.answers.map((a) => a.player_id));
    opts.answers
      .filter((a) => a.is_correct === false)
      .forEach((a) => (ensure(a.player_id).deltaDrinks += penalty));
    opts.players
      .filter((p) => !p.is_host && !answeredIds.has(p.id))
      .forEach((p) => (ensure(p.id).deltaDrinks += penalty));
  }

  if (q.type === "most_likely" && opts.targetPlayerId) {
    ensure(opts.targetPlayerId).deltaDrinks += penalty;
  }

  if (q.type === "dare") {
    // One answer from current actor (first non-host submission)
    const ans = opts.answers[0];
    if (ans) {
      if (ans.answer.accepted) ensure(ans.player_id).deltaDares += 1;
      else ensure(ans.player_id).deltaDrinks += penalty * 2;
    }
  }

  if (q.type === "would_you_rather") {
    // minority drinks. tie = everyone drinks.
    const counts = [0, 0];
    const voters: [string[], string[]] = [[], []];
    for (const a of opts.answers) {
      const c = a.answer.choice as 0 | 1;
      if (c === 0 || c === 1) {
        counts[c]++;
        voters[c].push(a.player_id);
      }
    }
    const min = counts[0] < counts[1] ? 0 : counts[1] < counts[0] ? 1 : -1;
    const drinkers =
      min === -1
        ? opts.players.filter((p) => !p.is_host).map((p) => p.id)
        : voters[min as 0 | 1];
    drinkers.forEach((id) => (ensure(id).deltaDrinks += penalty));
  }

  return Object.entries(out).map(([playerId, d]) => ({
    playerId,
    ...d,
  }));
}

// ---------- host actions ----------

export async function hostStartGame(room: RoomRow) {
  await updateRoom(room.id, { status: "playing", current_round: 0 });
  await hostNextQuestion(room);
}

export async function hostNextQuestion(room: RoomRow) {
  // fetch previously asked ids from room state if any — for Phase 2 we just
  // track "asked" in the room settings or reseed every game. Simple: use a
  // running memory on the room (we don't persist asked ids, just avoid repeats
  // within this session via a short TTL memory). For now: reshuffle, ignore past.
  const settings = room.settings;
  const nextRound = room.current_round + 1;
  if (nextRound > room.total_rounds) {
    await endRoom(room.id);
    return;
  }
  const q = pickNextQuestion(settings, new Set());
  if (!q) {
    await endRoom(room.id);
    return;
  }
  await broadcastQuestion({
    roomId: room.id,
    question: q,
    roundNumber: nextRound,
  });
}

export async function hostRevealRound(opts: {
  room: RoomRow;
  players: RoomPlayerRow[];
  answers: RoundAnswerRow[];
  targetPlayerId?: string;
}) {
  const deltas = computeRoundDeltas(opts);
  if (deltas.length) {
    await applyRoundResults({ roomId: opts.room.id, updates: deltas });
  }
  await setRoundStatus(opts.room.id, "revealed");
}

export async function hostSkip(room: any) {
  await hostNextQuestion(room);
}

// Host submits on behalf of "current actor" for dare flow.
export async function hostSubmitDare(opts: {
  roomId: string;
  roundNumber: number;
  questionId: string;
  playerId: string;
  accepted: boolean;
}) {
  await submitAnswer({
    roomId: opts.roomId,
    roundNumber: opts.roundNumber,
    playerId: opts.playerId,
    questionId: opts.questionId,
    answer: { accepted: opts.accepted },
    isCorrect: null,
  });
}
