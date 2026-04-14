"use client";

import { getSupabase } from "./supabase";
import type {
  RoomRow,
  RoomPlayerRow,
  RoundAnswerRow,
  RoomSettings,
  RoundStatus,
} from "@/types/multiplayer";
import type { Question } from "@/types/game";
import { generateCode } from "./roomCodes";

const DEFAULT_SETTINGS: RoomSettings = {
  categories: ["general", "pop", "spicy", "dare", "wyr"],
  difficulty: "any",
  maxPlayers: 10,
  speedBonus: true,
  doubleDrinks: false,
  speedRound: false,
};

export { DEFAULT_SETTINGS };

// ------------------ ROOM CRUD ------------------

export async function createRoom(opts: {
  hostDeviceId: string;
  settings?: Partial<RoomSettings>;
  totalRounds?: number;
}): Promise<RoomRow> {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase not configured");

  // pick a code not currently in use by a lobby/playing room
  const { data: active } = await sb
    .from("rooms")
    .select("code")
    .in("status", ["lobby", "playing"]);
  const used = new Set((active || []).map((r) => r.code));

  // try up to 8 times
  let code = generateCode(used);
  for (let i = 0; i < 8; i++) {
    const { data: exists } = await sb
      .from("rooms")
      .select("id")
      .eq("code", code)
      .in("status", ["lobby", "playing"])
      .maybeSingle();
    if (!exists) break;
    used.add(code);
    code = generateCode(used);
  }

  const settings: RoomSettings = { ...DEFAULT_SETTINGS, ...(opts.settings || {}) };

  const { data, error } = await sb
    .from("rooms")
    .insert({
      code,
      host_device_id: opts.hostDeviceId,
      status: "lobby",
      settings,
      total_rounds: opts.totalRounds ?? 15,
    })
    .select()
    .single();

  if (error) throw error;
  return data as RoomRow;
}

export async function getRoomByCode(code: string): Promise<RoomRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb
    .from("rooms")
    .select("*")
    .eq("code", code.toUpperCase())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as RoomRow) ?? null;
}

export async function updateRoom(
  roomId: string,
  patch: Partial<RoomRow>
): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from("rooms").update(patch).eq("id", roomId);
  if (error) throw error;
}

export async function endRoom(roomId: string): Promise<void> {
  await updateRoom(roomId, { status: "finished" });
}

// ------------------ PLAYERS ------------------

export async function joinRoom(opts: {
  roomId: string;
  deviceId: string;
  name: string;
  avatar: string;
  isHost?: boolean;
}): Promise<RoomPlayerRow> {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase not configured");

  // upsert by (room_id, device_id)
  const { data, error } = await sb
    .from("room_players")
    .upsert(
      {
        room_id: opts.roomId,
        device_id: opts.deviceId,
        name: opts.name,
        avatar: opts.avatar,
        is_host: !!opts.isHost,
        is_connected: true,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "room_id,device_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return data as RoomPlayerRow;
}

export async function listPlayers(roomId: string): Promise<RoomPlayerRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from("room_players")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });
  return (data as RoomPlayerRow[]) ?? [];
}

export async function updatePlayer(
  playerId: string,
  patch: Partial<RoomPlayerRow>
): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("room_players").update(patch).eq("id", playerId);
}

export async function bumpPlayerPresence(playerId: string): Promise<void> {
  await updatePlayer(playerId, {
    is_connected: true,
    last_seen_at: new Date().toISOString(),
  });
}

// ------------------ ROUNDS / ANSWERS ------------------

export async function broadcastQuestion(opts: {
  roomId: string;
  question: Question;
  roundNumber: number;
}): Promise<void> {
  await updateRoom(opts.roomId, {
    current_question_id: opts.question.id,
    current_question: opts.question,
    current_round: opts.roundNumber,
    current_round_status: "active",
    current_round_started_at: new Date().toISOString(),
  });
}

export async function setRoundStatus(
  roomId: string,
  status: RoundStatus
): Promise<void> {
  await updateRoom(roomId, { current_round_status: status });
}

export async function submitAnswer(opts: {
  roomId: string;
  roundNumber: number;
  playerId: string;
  questionId: string;
  answer: Record<string, any>;
  isCorrect?: boolean | null;
  responseMs?: number;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("round_answers").upsert(
    {
      room_id: opts.roomId,
      round_number: opts.roundNumber,
      player_id: opts.playerId,
      question_id: opts.questionId,
      answer: opts.answer,
      is_correct: opts.isCorrect ?? null,
      response_ms: opts.responseMs ?? null,
    },
    { onConflict: "room_id,round_number,player_id" }
  );
}

export async function listAnswersForRound(
  roomId: string,
  roundNumber: number
): Promise<RoundAnswerRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from("round_answers")
    .select("*")
    .eq("room_id", roomId)
    .eq("round_number", roundNumber)
    .order("answered_at", { ascending: true });
  return (data as RoundAnswerRow[]) ?? [];
}

export async function applyRoundResults(opts: {
  roomId: string;
  updates: { playerId: string; deltaScore?: number; deltaDrinks?: number; deltaDares?: number }[];
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  // Run in parallel — small list per round.
  await Promise.all(
    opts.updates.map(async (u) => {
      const { data } = await sb
        .from("room_players")
        .select("score,drinks,dares")
        .eq("id", u.playerId)
        .single();
      if (!data) return;
      await sb
        .from("room_players")
        .update({
          score: data.score + (u.deltaScore || 0),
          drinks: data.drinks + (u.deltaDrinks || 0),
          dares: data.dares + (u.deltaDares || 0),
        })
        .eq("id", u.playerId);
    })
  );
}

// ------------------ SUBSCRIPTIONS ------------------

export interface RoomSubscription {
  unsubscribe: () => void;
}

export function subscribeToRoom(
  roomId: string,
  handlers: {
    onRoom?: (row: RoomRow) => void;
    onPlayers?: () => void;
    onAnswers?: () => void;
    onStatus?: (status: string) => void;
  }
): RoomSubscription {
  const sb = getSupabase();
  if (!sb) return { unsubscribe: () => {} };

  const channel = sb
    .channel(`room:${roomId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
      (payload: any) => {
        console.log("[realtime] rooms change", payload.eventType);
        if (payload.new && handlers.onRoom) handlers.onRoom(payload.new as RoomRow);
      }
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "room_players",
        filter: `room_id=eq.${roomId}`,
      },
      (payload: any) => {
        console.log("[realtime] room_players change", payload.eventType);
        handlers.onPlayers?.();
      }
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "round_answers",
        filter: `room_id=eq.${roomId}`,
      },
      (payload: any) => {
        console.log("[realtime] round_answers change", payload.eventType);
        handlers.onAnswers?.();
      }
    )
    .subscribe((status, err) => {
      console.log("[realtime] channel status:", status, err || "");
      handlers.onStatus?.(status);
    });

  return {
    unsubscribe: () => {
      sb.removeChannel(channel);
    },
  };
}
