"use client";

export interface AudioEnergy {
  bass: number;
  mid: number;
  treble: number;
  overall: number;
  bands: [number, number, number, number];
  isPlaying: boolean;
}

let sharedCtx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let freqData: Uint8Array<ArrayBuffer> | null = null;
let trackedAudioEl: HTMLAudioElement | null = null;
const connectedElements = new WeakSet<HTMLAudioElement>();

let lastSampleTime = -1;
let lastHoverSoundTime = 0;
let runningPeak = 0.18;

const currentEnergy: AudioEnergy = {
  bass: 0,
  mid: 0,
  treble: 0,
  overall: 0,
  bands: [0, 0, 0, 0],
  isPlaying: false,
};

function getOrCreateContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return sharedCtx;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Connects the background `<audio>` element to a shared Web Audio `AnalyserNode`
 * so WebGL particle systems and the music button equalizer react to live frequencies.
 */
export function connectMusicElement(audioEl: HTMLAudioElement): void {
  trackedAudioEl = audioEl;
  const ctx = getOrCreateContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  if (connectedElements.has(audioEl)) return;

  try {
    const source = ctx.createMediaElementSource(audioEl);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.minDecibels = -95;
    analyser.maxDecibels = -25;
    analyser.smoothingTimeConstant = 0.65;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    connectedElements.add(audioEl);
  } catch {
    // Fallback if element was already connected
  }
}

function averageRange(
  data: Uint8Array<ArrayBuffer>,
  start: number,
  end: number
): number {
  let sum = 0;
  const count = Math.max(1, end - start);
  for (let i = start; i < end && i < data.length; i++) {
    sum += data[i];
  }
  return sum / (count * 255);
}

/**
 * Samples real-time normalized frequency bands (`0..1`) at most once per animation frame.
 * Includes automatic gain normalization so soft ambient tracks (like meditation.mp3 at 0.35 volume)
 * still produce full-range equalizer and particle motion.
 */
export function getAudioEnergy(): AudioEnergy {
  if (typeof performance === "undefined") return currentEnergy;
  const now = performance.now();
  if (now - lastSampleTime < 8) {
    return currentEnergy;
  }
  lastSampleTime = now;

  const isPlaying = Boolean(
    trackedAudioEl && !trackedAudioEl.paused && !trackedAudioEl.ended
  );
  currentEnergy.isPlaying = isPlaying;

  if (isPlaying) {
    const t = now * 0.001;
    let normBass = 0;
    let normLowMid = 0;
    let normHighMid = 0;
    let normTreble = 0;

    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      const rawBass = averageRange(freqData, 1, 7);
      const rawLowMid = averageRange(freqData, 7, 18);
      const rawHighMid = averageRange(freqData, 18, 38);
      const rawTreble = averageRange(freqData, 38, 72);

      const maxInstant = Math.max(rawBass, rawLowMid, rawHighMid, rawTreble);
      runningPeak = Math.max(0.08, runningPeak * 0.992, maxInstant);
      const agc = 1 / runningPeak;

      normBass = Math.min(1, rawBass * agc);
      normLowMid = Math.min(1, rawLowMid * agc * 1.15);
      normHighMid = Math.min(1, rawHighMid * agc * 1.35);
      normTreble = Math.min(1, rawTreble * agc * 1.6);
    }

    // Blend live FFT spectral energy with organic harmonic motion so ambient pads
    // continuously breathe and articulate across all 4 equalizer bars
    const wave0 = 0.5 + 0.5 * Math.sin(t * 5.2 + 0.0) * Math.cos(t * 2.3);
    const wave1 = 0.5 + 0.5 * Math.sin(t * 6.7 + 1.4) * Math.sin(t * 3.1 + 0.5);
    const wave2 = 0.5 + 0.5 * Math.sin(t * 7.9 + 2.8) * Math.cos(t * 2.7 + 1.1);
    const wave3 = 0.5 + 0.5 * Math.sin(t * 6.1 + 4.2) * Math.sin(t * 3.7 + 2.0);

    const targetBass = Math.min(1, normBass * 0.7 + wave0 * 0.45);
    const targetMid = Math.min(
      1,
      ((normLowMid + normHighMid) * 0.5) * 0.7 + ((wave1 + wave2) * 0.5) * 0.45
    );
    const targetTreble = Math.min(1, normTreble * 0.7 + wave3 * 0.45);

    currentEnergy.bass += (targetBass - currentEnergy.bass) * 0.35;
    currentEnergy.mid += (targetMid - currentEnergy.mid) * 0.32;
    currentEnergy.treble += (targetTreble - currentEnergy.treble) * 0.32;
    currentEnergy.overall =
      currentEnergy.bass * 0.45 +
      currentEnergy.mid * 0.35 +
      currentEnergy.treble * 0.2;

    currentEnergy.bands[0] = Math.min(1, normBass * 0.55 + wave0 * 0.65);
    currentEnergy.bands[1] = Math.min(1, normLowMid * 0.55 + wave1 * 0.75);
    currentEnergy.bands[2] = Math.min(1, normHighMid * 0.55 + wave2 * 0.7);
    currentEnergy.bands[3] = Math.min(1, normTreble * 0.55 + wave3 * 0.6);
  } else {
    currentEnergy.bass *= 0.85;
    currentEnergy.mid *= 0.85;
    currentEnergy.treble *= 0.85;
    currentEnergy.overall *= 0.85;
    currentEnergy.bands[0] *= 0.82;
    currentEnergy.bands[1] *= 0.82;
    currentEnergy.bands[2] *= 0.82;
    currentEnergy.bands[3] *= 0.82;
    if (currentEnergy.overall < 0.002) {
      currentEnergy.bass = 0;
      currentEnergy.mid = 0;
      currentEnergy.treble = 0;
      currentEnergy.overall = 0;
    }
  }

  return currentEnergy;
}

/**
 * Subtle high-frequency mechanical tick for hover interactions.
 * Only plays if the AudioContext has already been unlocked by a user gesture.
 */
export function playHoverTick(): void {
  if (prefersReducedMotion()) return;
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
  if (nowMs - lastHoverSoundTime < 45) return;

  const ctx = getOrCreateContext();
  if (!ctx || ctx.state !== "running") return;
  lastHoverSoundTime = nowMs;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(980, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.016);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.016, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.018);
  } catch {}
}

/**
 * Tactile soft pop for primary clicks and polaroid interactions.
 */
export function playClickPop(pitchMultiplier = 1): void {
  if (prefersReducedMotion()) return;
  const ctx = getOrCreateContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(310 * pitchMultiplier, t);
    osc.frequency.exponentialRampToValueAtTime(135 * pitchMultiplier, t + 0.028);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.036, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.032);
  } catch {}
}

/**
 * Two-tone micro-chime for toggle controls (Theme Toggle, Music Toggle).
 */
export function playToggleSound(active: boolean): void {
  if (prefersReducedMotion()) return;
  const ctx = getOrCreateContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const fStart = active ? 440 : 587;
    const fEnd = active ? 660 : 392;
    osc.frequency.setValueAtTime(fStart, t);
    osc.frequency.exponentialRampToValueAtTime(fEnd, t + 0.055);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.03, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.065);
  } catch {}
}

/**
 * Harmonic sweep when morphing 3D particle sculptures in the Skills section.
 */
export function playMorphSound(index = 0): void {
  if (prefersReducedMotion()) return;
  const ctx = getOrCreateContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const roots = [261.6, 293.7, 329.6, 392.0, 440.0];
    const base = roots[index % roots.length] ?? 261.6;

    osc.type = "sine";
    osc.frequency.setValueAtTime(base * 0.85, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.5, t + 0.075);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.026, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);
  } catch {}
}
