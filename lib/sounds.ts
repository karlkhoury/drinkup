"use client";

// Lightweight SoundManager — uses Web Audio API to synthesize effects
// so the app ships with zero audio assets. Drop mp3 files in /public/sounds
// and swap the methods to Howler.js later if desired.

type SoundName =
  | "tap"
  | "correct"
  | "wrong"
  | "drink"
  | "drumroll"
  | "whoosh"
  | "win";

class SoundManagerImpl {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      try {
        const AC =
          (window as any).AudioContext || (window as any).webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch {
        return null;
      }
    }
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
  }

  isMuted() {
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gain = 0.15,
    delay = 0
  ) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  private sweep(
    fromF: number,
    toF: number,
    duration: number,
    type: OscillatorType = "sawtooth",
    gain = 0.12
  ) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromF, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toF), t0 + duration);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  play(name: SoundName) {
    switch (name) {
      case "tap":
        return this.tone(520, 0.06, "triangle", 0.08);
      case "correct":
        this.tone(660, 0.12, "triangle", 0.15);
        this.tone(880, 0.18, "triangle", 0.15, 0.1);
        this.tone(1320, 0.25, "triangle", 0.12, 0.22);
        return;
      case "wrong":
        this.sweep(440, 90, 0.5, "sawtooth", 0.18);
        return;
      case "drink":
        this.sweep(180, 80, 0.9, "square", 0.18);
        this.tone(90, 0.6, "triangle", 0.2, 0.1);
        return;
      case "drumroll":
        for (let i = 0; i < 14; i++) {
          this.tone(120 + (i % 2) * 20, 0.04, "square", 0.08, i * 0.05);
        }
        return;
      case "whoosh":
        this.sweep(900, 180, 0.3, "sine", 0.1);
        return;
      case "win":
        const notes = [523, 659, 784, 1046];
        notes.forEach((n, i) =>
          this.tone(n, 0.25, "triangle", 0.18, i * 0.12)
        );
        return;
    }
  }

  playCorrect() {
    this.play("correct");
  }
  playWrong() {
    this.play("wrong");
  }
  playDrink() {
    this.play("drink");
  }
  playDrumroll() {
    this.play("drumroll");
  }
  playTap() {
    this.play("tap");
  }
  playWhoosh() {
    this.play("whoosh");
  }
  playWin() {
    this.play("win");
  }
}

export const SoundManager = new SoundManagerImpl();

export function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined") return;
  if (typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {}
  }
}
