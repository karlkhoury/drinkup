import type { CategoryId, Difficulty, PackSlug, Question, QuestionType } from "./game";

export type RoomStatus = "lobby" | "playing" | "finished";
export type RoundStatus = "waiting" | "active" | "revealed";

export interface RoomSettings {
  // legacy: Phase 1/2 rooms filtered by category. Kept for backward compat but
  // Phase 3+ authoritatively uses `packs`.
  categories?: CategoryId[];
  packs: PackSlug[];
  difficulty: Difficulty | "any";
  maxPlayers: number;
  speedBonus: boolean;
  doubleDrinks: boolean;
  speedRound: boolean; // 10 sec timer
  hostIsSubscriber?: boolean;
}

export interface RoomRow {
  id: string;
  code: string;
  host_device_id: string;
  status: RoomStatus;
  settings: RoomSettings;
  current_question_id: string | null;
  current_question: Question | null;
  current_round: number;
  current_round_status: RoundStatus;
  current_round_started_at: string | null;
  total_rounds: number;
  created_at: string;
  updated_at: string;
}

export interface RoomPlayerRow {
  id: string;
  room_id: string;
  device_id: string;
  name: string;
  avatar: string;
  score: number;
  drinks: number;
  dares: number;
  is_host: boolean;
  is_connected: boolean;
  joined_at: string;
  last_seen_at: string;
}

export interface RoundAnswerRow {
  id: string;
  room_id: string;
  round_number: number;
  player_id: string;
  question_id: string;
  // for trivia: { optionIdx: number }
  // for most_likely: { targetPlayerId: string }
  // for dare: { accepted: boolean }
  // for wyr: { choice: 0 | 1 }
  answer: Record<string, any>;
  is_correct: boolean | null;
  response_ms: number | null;
  answered_at: string;
}

export type PowerUp = "doubleDrinks" | "speedRound" | "suddenDeath";
