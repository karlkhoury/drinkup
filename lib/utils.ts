import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const AVATARS = [
  "🦄", "🐉", "🐙", "🦊", "🐼", "🦁", "🐸", "🦖", "🐲", "🦩",
  "🐨", "🐯", "🐵", "🦥", "🐰", "🐢", "🦚", "🦈", "🦉", "🐝",
];

export function randomAvatar(taken: string[] = []): string {
  const available = AVATARS.filter((a) => !taken.includes(a));
  return pick(available.length ? available : AVATARS) ?? "🎉";
}
