// Curated 4-letter fun words for room codes.
// Avoids offensive / confusing words. Falls back to random if all taken.
export const ROOM_WORDS: string[] = [
  "YOLO", "BOOM", "BEER", "WINE", "VIBE", "LOUD", "WILD", "KICK",
  "JAMS", "FIRE", "COOL", "ROCK", "DICE", "POUR", "FOAM", "CHUG",
  "KEGS", "SIPS", "HYPE", "GLOW", "RAVE", "CLUB", "BASH", "BOSS",
  "ICED", "DUEL", "ACES", "JACK", "HIGH", "GAME", "PLAY", "LUCK",
  "FUNK", "MINT", "DUDE", "MANE", "MOOD", "ZEST", "ZING", "BUZZ",
  "TOPS", "JAZZ", "FIZZ", "TACO", "ZOOM", "BEAM", "VAMP", "SPIN",
  "STAR", "ROXY", "DIVE", "FLEX", "SHOT", "KING", "SOLO", "DUET",
  "EPIC", "GOLD", "NEON", "TRIP", "VOLT", "WAVE", "JINX", "PLUM",
  "LIME", "LAVA", "POOF", "FOMO", "BRIE", "OPAL", "OINK", "WOOF",
  "MEOW", "HISS", "PUMA", "LYNX", "OWLS", "CRAB", "JAMS", "MINT",
];

export function generateCode(existing: Set<string> = new Set()): string {
  const pool = ROOM_WORDS.filter((w) => !existing.has(w));
  if (pool.length > 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  // fallback: random 4 uppercase (no confusing chars: 0/O, 1/I/L)
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function normalizeCode(c: string): string {
  return c.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
}
