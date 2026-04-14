"use client";

// Lightweight device identity: uuid stored in localStorage.
// Not authentication — just lets the same browser be recognized
// across reloads so a host can reclaim their room, a player their seat.

const KEY = "drinkup.device_id";

export function getDeviceId(): string {
  if (typeof window === "undefined") return "ssr";
  let v = window.localStorage.getItem(KEY);
  if (!v) {
    v =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(KEY, v);
  }
  return v;
}

// Per-room memory: host_id, player_id, last name/avatar — handy for rejoin.
export interface RoomMemory {
  playerId?: string;
  name?: string;
  avatar?: string;
  role?: "host" | "player";
}

export function getRoomMemory(code: string): RoomMemory {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(
      window.localStorage.getItem(`drinkup.room.${code}`) || "{}"
    );
  } catch {
    return {};
  }
}

export function setRoomMemory(code: string, memory: RoomMemory) {
  if (typeof window === "undefined") return;
  const existing = getRoomMemory(code);
  window.localStorage.setItem(
    `drinkup.room.${code}`,
    JSON.stringify({ ...existing, ...memory })
  );
}

export function clearRoomMemory(code: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(`drinkup.room.${code}`);
}
