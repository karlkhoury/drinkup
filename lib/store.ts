"use client";

import { create } from "zustand";
import type {
  CategoryId,
  Difficulty,
  GameState,
  PackSlug,
  Player,
  Question,
} from "@/types/game";
import { QUESTIONS } from "@/data/questions";
import { pick, shuffle, uid } from "@/lib/utils";

interface Actions {
  addPlayer: (name: string, avatar: string) => void;
  removePlayer: (id: string) => void;
  setCategories: (c: CategoryId[]) => void;
  setPacks: (p: PackSlug[]) => void;
  setDifficulty: (d: Difficulty | "any") => void;
  setRounds: (n: number) => void;
  startGame: () => void;
  drawQuestion: () => void;
  answerTrivia: (optionIdx: number) => void;
  pickMostLikely: (playerId: string) => void;
  resolveDare: (accepted: boolean) => void;
  resolveWYR: (minorityPlayerIds: string[]) => void;
  nextTurn: () => void;
  reset: () => void;
}

const initialState: GameState = {
  players: [],
  selectedCategories: ["general", "pop", "spicy", "dare", "wyr"],
  selectedPacks: ["party_classics"],
  difficulty: "any",
  rounds: 15,
  currentRound: 0,
  currentPlayerIndex: 0,
  currentQuestion: null,
  askedIds: [],
  status: "idle",
  lastResult: null,
};

export const useGame = create<GameState & Actions>((set, get) => ({
  ...initialState,

  addPlayer: (name, avatar) =>
    set((s) => ({
      players: [
        ...s.players,
        {
          id: uid(),
          name: name.trim(),
          avatar,
          drinks: 0,
          correct: 0,
          wrong: 0,
          dares: 0,
        },
      ],
    })),

  removePlayer: (id) =>
    set((s) => ({ players: s.players.filter((p) => p.id !== id) })),

  setCategories: (c) => set({ selectedCategories: c }),
  setPacks: (p) => set({ selectedPacks: p }),
  setDifficulty: (d) => set({ difficulty: d }),
  setRounds: (n) => set({ rounds: n }),

  startGame: () => {
    const { players } = get();
    if (players.length < 2) return;
    set({
      status: "playing",
      currentRound: 1,
      currentPlayerIndex: 0,
      askedIds: [],
      currentQuestion: null,
      lastResult: null,
      players: players.map((p) => ({
        ...p,
        drinks: 0,
        correct: 0,
        wrong: 0,
        dares: 0,
      })),
    });
    get().drawQuestion();
  },

  drawQuestion: () => {
    const { selectedPacks, difficulty, askedIds } = get();
    const packs = new Set(selectedPacks);
    let pool = QUESTIONS.filter((q) => packs.has(q.pack)).filter(
      (q) => !askedIds.includes(q.id)
    );
    if (difficulty !== "any") {
      const filtered = pool.filter((q) => q.difficulty === difficulty);
      if (filtered.length > 5) pool = filtered;
    }
    if (pool.length === 0) {
      pool = QUESTIONS.filter((q) => packs.has(q.pack));
      set({ askedIds: [] });
    }
    const q = pick(shuffle(pool)) as Question | undefined;
    set({ currentQuestion: q ?? null, lastResult: null, status: "playing" });
  },

  answerTrivia: (optionIdx) => {
    const { currentQuestion, players, currentPlayerIndex } = get();
    if (!currentQuestion || currentQuestion.type !== "trivia") return;
    const opts = currentQuestion.options as
      | { text: string; is_correct: boolean }[]
      | undefined;
    const chosen = opts?.[optionIdx];
    const isCorrect = !!chosen?.is_correct;
    const updated = players.map((p, i) => {
      if (i !== currentPlayerIndex) return p;
      return isCorrect
        ? { ...p, correct: p.correct + 1 }
        : {
            ...p,
            wrong: p.wrong + 1,
            drinks: p.drinks + (currentQuestion.drink_penalty || 1),
          };
    });
    set({
      players: updated,
      lastResult: isCorrect ? "correct" : "wrong",
      status: "reveal",
      askedIds: [...get().askedIds, currentQuestion.id],
    });
  },

  pickMostLikely: (playerId) => {
    const { currentQuestion, players } = get();
    if (!currentQuestion) return;
    const updated = players.map((p) =>
      p.id === playerId
        ? { ...p, drinks: p.drinks + (currentQuestion.drink_penalty || 1) }
        : p
    );
    set({
      players: updated,
      lastResult: "drink",
      status: "reveal",
      askedIds: [...get().askedIds, currentQuestion.id],
    });
  },

  resolveDare: (accepted) => {
    const { currentQuestion, players, currentPlayerIndex } = get();
    if (!currentQuestion) return;
    const updated = players.map((p, i) => {
      if (i !== currentPlayerIndex) return p;
      return accepted
        ? { ...p, dares: p.dares + 1 }
        : { ...p, drinks: p.drinks + (currentQuestion.drink_penalty || 2) };
    });
    set({
      players: updated,
      lastResult: accepted ? "dare" : "drink",
      status: "reveal",
      askedIds: [...get().askedIds, currentQuestion.id],
    });
  },

  resolveWYR: (minorityPlayerIds) => {
    const { currentQuestion, players } = get();
    if (!currentQuestion) return;
    const updated = players.map((p) =>
      minorityPlayerIds.includes(p.id)
        ? { ...p, drinks: p.drinks + (currentQuestion.drink_penalty || 1) }
        : p
    );
    set({
      players: updated,
      lastResult: "drink",
      status: "reveal",
      askedIds: [...get().askedIds, currentQuestion.id],
    });
  },

  nextTurn: () => {
    const { players, currentPlayerIndex, currentRound, rounds } = get();
    const nextIdx = (currentPlayerIndex + 1) % players.length;
    const nextRound =
      nextIdx === 0 ? currentRound + 1 : currentRound;
    if (nextRound > rounds) {
      set({ status: "finished", currentQuestion: null });
      return;
    }
    set({
      currentPlayerIndex: nextIdx,
      currentRound: nextRound,
      lastResult: null,
    });
    get().drawQuestion();
  },

  reset: () => set({ ...initialState }),
}));
