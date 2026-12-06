"use client";

export type SoundEffect =
  | "pop"
  | "sparkle"
  | "seal"
  | "flip"
  | "match"
  | "win"
  | "tick"
  | "blow"
  | "cut"
  | "wish"
  | "unwrap";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockAudioContext() {
  getAudioContext();
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number,
) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSfx(effect: SoundEffect, enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (effect) {
    case "pop":
      playTone(ctx, 420, 0.09, "sine", 0.11, 0, 140);
      playTone(ctx, 760, 0.08, "triangle", 0.05, 0.02, 1180);
      break;
    case "sparkle":
      playTone(ctx, 880, 0.18, "sine", 0.05, 0);
      playTone(ctx, 1174.66, 0.2, "sine", 0.045, 0.05);
      playTone(ctx, 1396.91, 0.24, "sine", 0.04, 0.1);
      break;
    case "seal":
      playTone(ctx, 260, 0.12, "triangle", 0.08, 0, 180);
      playTone(ctx, 523.25, 0.26, "sine", 0.06, 0.06);
      playTone(ctx, 659.25, 0.3, "sine", 0.055, 0.12);
      playTone(ctx, 783.99, 0.36, "sine", 0.05, 0.18);
      break;
    case "flip":
      playTone(ctx, 340, 0.07, "sine", 0.045, 0, 520);
      break;
    case "match":
      playTone(ctx, 587.33, 0.18, "sine", 0.065, 0);
      playTone(ctx, 880, 0.26, "sine", 0.065, 0.08);
      break;
    case "win":
      [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
        playTone(ctx, note, 0.32, "sine", 0.06, idx * 0.075);
      });
      break;
    case "tick":
      playTone(ctx, 620, 0.035, "triangle", 0.035, 0, 460);
      break;
    case "blow":
      playTone(ctx, 280, 0.25, "sine", 0.04, 0, 110);
      break;
    case "cut":
      playTone(ctx, 440, 0.14, "triangle", 0.06, 0, 620);
      playTone(ctx, 659.25, 0.24, "sine", 0.05, 0.08);
      break;
    case "wish":
      [659.25, 783.99, 987.77, 1318.51].forEach((note, idx) => {
        playTone(ctx, note, 0.38, "sine", 0.045, idx * 0.07);
      });
      break;
    case "unwrap":
      [392, 493.88, 587.33, 783.99, 987.77].forEach((note, idx) => {
        playTone(ctx, note, 0.42, "sine", 0.06, idx * 0.07);
      });
      break;
  }
}

// Gentle music-box arrangement of "Happy Birthday" in F major for Birthday Radio
const MELODY_NOTES: [number, number][] = [
  [392.0, 0.36], // G4
  [392.0, 0.24], // G4
  [440.0, 0.55], // A4
  [392.0, 0.55], // G4
  [523.25, 0.55], // C5
  [493.88, 1.05], // B4

  [392.0, 0.36], // G4
  [392.0, 0.24], // G4
  [440.0, 0.55], // A4
  [392.0, 0.55], // G4
  [587.33, 0.55], // D5
  [523.25, 1.05], // C5

  [392.0, 0.36], // G4
  [392.0, 0.24], // G4
  [783.99, 0.55], // G5
  [659.25, 0.55], // E5
  [523.25, 0.55], // C5
  [493.88, 0.55], // B4
  [440.0, 0.9], // A4

  [698.46, 0.36], // F5
  [698.46, 0.24], // F5
  [659.25, 0.55], // E5
  [523.25, 0.55], // C5
  [587.33, 0.55], // D5
  [523.25, 1.35], // C5
  [0, 0.9], // gentle breath before next loop
];

export class BirthdayMusicBox {
  private timer: number | null = null;
  private stepIndex = 0;
  private playing = false;
  private volume = 0.7;

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  start() {
    if (this.playing) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    this.playing = true;
    this.scheduleNext();
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private scheduleNext() {
    if (!this.playing) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const [freq, duration] = MELODY_NOTES[this.stepIndex % MELODY_NOTES.length];
    const gainLevel = 0.032 * this.volume;
    if (freq > 0 && gainLevel > 0.001) {
      playTone(ctx, freq, duration * 1.2, "sine", gainLevel, 0);
      playTone(ctx, freq * 2, duration * 0.6, "triangle", gainLevel * 0.18, 0);
      playTone(ctx, freq * 0.5, duration * 1.1, "sine", gainLevel * 0.25, 0);
    }
    this.stepIndex = (this.stepIndex + 1) % MELODY_NOTES.length;
    this.timer = window.setTimeout(() => this.scheduleNext(), duration * 1000);
  }
}
