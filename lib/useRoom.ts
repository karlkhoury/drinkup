"use client";

import { useEffect, useRef } from "react";
import {
  getRoomByCode,
  listPlayers,
  listAnswersForRound,
  subscribeToRoom,
} from "./realtime";
import { useMpStore } from "./mpStore";
import { hasSupabase } from "./supabase";
import { getSupabase } from "./supabase";

// Poll interval when realtime is the fast path (just a safety net).
const SLOW_POLL_MS = 5000;
// Poll interval when realtime isn't connected — acts as the actual transport.
const FAST_POLL_MS = 1500;

// Subscribe to a room by code and keep the mp store hydrated.
// Uses Supabase Realtime postgres_changes + a polling fallback so the UI
// stays live even if realtime isn't enabled for the project.
export function useRoom(code: string | undefined) {
  const { setRoom, setPlayers, setAnswers, setLoading, setError } = useMpStore();

  useEffect(() => {
    if (!code) return;
    if (!hasSupabase()) {
      setError(
        "Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    let cancelled = false;
    let sub: { unsubscribe: () => void } | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let realtimeConnected = false;
    let roomIdRef: string | null = null;

    async function hydrate(roomId: string) {
      const currentRound = useMpStore.getState().room?.current_round ?? 0;
      const [playersRes, answersRes, roomRes] = await Promise.all([
        listPlayers(roomId),
        listAnswersForRound(roomId, currentRound),
        getSupabase()?.from("rooms").select("*").eq("id", roomId).maybeSingle(),
      ]);
      if (cancelled) return;
      setPlayers(playersRes);
      setAnswers(answersRes);
      if (roomRes?.data) setRoom(roomRes.data as any);
    }

    function schedulePoll(ms: number) {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (!roomIdRef) return;
        hydrate(roomIdRef).catch(() => {});
      }, ms);
    }

    (async () => {
      setLoading(true);
      const room = await getRoomByCode(code);
      if (cancelled) return;
      if (!room) {
        setError(`Room ${code} not found`);
        setLoading(false);
        return;
      }
      setRoom(room);
      setError(null);
      roomIdRef = room.id;
      await hydrate(room.id);
      setLoading(false);

      sub = subscribeToRoom(room.id, {
        onRoom: (r) => setRoom(r),
        onPlayers: () => {
          if (!roomIdRef) return;
          listPlayers(roomIdRef).then((p) => {
            if (!cancelled) setPlayers(p);
          });
        },
        onAnswers: () => {
          const cur = useMpStore.getState().room;
          if (!cur) return;
          listAnswersForRound(cur.id, cur.current_round).then((a) => {
            if (!cancelled) setAnswers(a);
          });
        },
        onStatus: (status) => {
          const wasConnected = realtimeConnected;
          realtimeConnected = status === "SUBSCRIBED";
          if (realtimeConnected !== wasConnected) {
            schedulePoll(realtimeConnected ? SLOW_POLL_MS : FAST_POLL_MS);
          }
        },
      });

      // Start with fast polling until realtime SUBSCRIBES.
      schedulePoll(FAST_POLL_MS);
    })();

    return () => {
      cancelled = true;
      sub?.unsubscribe();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [code, setRoom, setPlayers, setAnswers, setLoading, setError]);
}
