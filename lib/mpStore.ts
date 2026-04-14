"use client";

import { create } from "zustand";
import type {
  RoomRow,
  RoomPlayerRow,
  RoundAnswerRow,
} from "@/types/multiplayer";

interface MpState {
  room: RoomRow | null;
  players: RoomPlayerRow[];
  answers: RoundAnswerRow[];
  me: RoomPlayerRow | null;
  loading: boolean;
  error: string | null;
  setRoom: (r: RoomRow | null) => void;
  setPlayers: (p: RoomPlayerRow[]) => void;
  setAnswers: (a: RoundAnswerRow[]) => void;
  setMe: (p: RoomPlayerRow | null) => void;
  setLoading: (b: boolean) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useMpStore = create<MpState>((set) => ({
  room: null,
  players: [],
  answers: [],
  me: null,
  loading: false,
  error: null,
  setRoom: (r) => set({ room: r }),
  setPlayers: (p) => set({ players: p }),
  setAnswers: (a) => set({ answers: a }),
  setMe: (p) => set({ me: p }),
  setLoading: (b) => set({ loading: b }),
  setError: (e) => set({ error: e }),
  reset: () =>
    set({
      room: null,
      players: [],
      answers: [],
      me: null,
      loading: false,
      error: null,
    }),
}));
