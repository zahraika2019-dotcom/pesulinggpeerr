import type { MoodKey } from '../types/pesuling';

const STORAGE_KEY = 'pesuling_sfx_enabled';

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;
let lastGlobalPlayMs = 0;

try {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === '0' || saved === 'false') sfxEnabled = false;
} catch {
  // ignore storage error
}

export function isSoundEnabled(): boolean {
  return sfxEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage error
  }
  if (enabled) {
    playToggleSound(true);
  }
}

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  opts: {
    freq: number;
    endFreq?: number;
    type?: OscillatorType;
    gain?: number;
    startOffset?: number;
    duration?: number;
    attack?: number;
  },
) {
  const now = ctx.currentTime + (opts.startOffset ?? 0);
  const dur = opts.duration ?? 0.16;
  const peak = opts.gain ?? 0.11;
  const attack = opts.attack ?? 0.012;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freq, now);
  if (opts.endFreq && opts.endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(opts.endFreq, now + dur);
  }

  // Gentle low-pass keeps toy sounds warm, soft, and pleasant (never harsh)
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2800, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(peak, now + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + dur + 0.02);
}

/** Cute glossy 3D bubble pop for general buttons & interactive taps */
export function playPopSound(pitchShift = 1): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    freq: 360 * pitchShift,
    endFreq: 690 * pitchShift,
    type: 'sine',
    gain: 0.095,
    duration: 0.095,
    attack: 0.008,
  });
  playTone(ctx, {
    freq: 720 * pitchShift,
    endFreq: 980 * pitchShift,
    type: 'triangle',
    gain: 0.035,
    startOffset: 0.018,
    duration: 0.075,
    attack: 0.006,
  });
}

/** Cute bouncy spring boing for mascots */
export function playBoingSound(gender: 'female' | 'male' = 'female'): void {
  const ctx = getCtx();
  if (!ctx) return;
  const base = gender === 'female' ? 392 : 294; // G4 vs D4
  playTone(ctx, {
    freq: base * 0.72,
    endFreq: base * 1.48,
    type: 'sine',
    gain: 0.11,
    duration: 0.15,
    attack: 0.01,
  });
  playTone(ctx, {
    freq: base * 1.48,
    endFreq: base * 1.15,
    type: 'triangle',
    gain: 0.065,
    startOffset: 0.1,
    duration: 0.14,
    attack: 0.01,
  });
  playTone(ctx, {
    freq: base * 2,
    endFreq: base * 2.15,
    type: 'sine',
    gain: 0.045,
    startOffset: 0.16,
    duration: 0.2,
    attack: 0.012,
  });
}

/** Sparkling pastel chime arpeggio for stickers, saves, badges & success */
export function playChimeSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((n, i) => {
    playTone(ctx, {
      freq: n,
      type: 'triangle',
      gain: 0.075,
      startOffset: i * 0.058,
      duration: 0.28,
      attack: 0.01,
    });
  });
}

/** Cheerful pentatonic marimba note as users click through sidebar menus */
export function playNavSound(index = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0];
  const f = scale[Math.abs(index) % scale.length];
  playTone(ctx, {
    freq: f,
    endFreq: f * 1.015,
    type: 'sine',
    gain: 0.09,
    duration: 0.14,
    attack: 0.008,
  });
  playTone(ctx, {
    freq: f * 2,
    type: 'triangle',
    gain: 0.028,
    duration: 0.09,
    attack: 0.006,
  });
}

/** Distinct playful toy sound for each floating sticker */
export function playStickerSound(id: string): void {
  const ctx = getCtx();
  if (!ctx) return;
  switch (id) {
    case 'plane':
      playTone(ctx, { freq: 340, endFreq: 980, type: 'sine', gain: 0.08, duration: 0.22 });
      playTone(ctx, { freq: 680, endFreq: 1200, type: 'triangle', gain: 0.035, startOffset: 0.05, duration: 0.16 });
      break;
    case 'cloud':
      playTone(ctx, { freq: 440, endFreq: 523.25, type: 'sine', gain: 0.075, duration: 0.22 });
      playTone(ctx, { freq: 659.25, endFreq: 587.33, type: 'sine', gain: 0.045, startOffset: 0.08, duration: 0.22 });
      break;
    case 'star':
      playChimeSound();
      break;
    case 'heart':
      playTone(ctx, { freq: 523.25, type: 'sine', gain: 0.085, duration: 0.12 });
      playTone(ctx, { freq: 659.25, type: 'sine', gain: 0.085, startOffset: 0.09, duration: 0.22 });
      break;
    case 'rainbow': {
      const notes = [440, 523.25, 659.25, 783.99, 987.77];
      notes.forEach((f, i) => {
        playTone(ctx, { freq: f, type: 'sine', gain: 0.06, startOffset: i * 0.042, duration: 0.2 });
      });
      break;
    }
    case 'note':
      playTone(ctx, { freq: 587.33, type: 'triangle', gain: 0.09, duration: 0.12 });
      playTone(ctx, { freq: 783.99, type: 'triangle', gain: 0.09, startOffset: 0.1, duration: 0.18 });
      playTone(ctx, { freq: 659.25, type: 'triangle', gain: 0.08, startOffset: 0.22, duration: 0.22 });
      break;
    default:
      playPopSound(1.25);
  }
}

/** Expressive cute sound matching each of the 8 mood emojis */
export function playMoodSound(mood: MoodKey): void {
  const ctx = getCtx();
  if (!ctx) return;
  switch (mood) {
    case 'happy':
      playTone(ctx, { freq: 523.25, type: 'triangle', gain: 0.09, duration: 0.14 });
      playTone(ctx, { freq: 659.25, type: 'triangle', gain: 0.09, startOffset: 0.08, duration: 0.16 });
      playTone(ctx, { freq: 783.99, type: 'sine', gain: 0.09, startOffset: 0.16, duration: 0.24 });
      break;
    case 'excited':
      playChimeSound();
      break;
    case 'calm':
      playTone(ctx, { freq: 392.0, type: 'sine', gain: 0.08, duration: 0.34, attack: 0.04 });
      playTone(ctx, { freq: 587.33, type: 'sine', gain: 0.055, startOffset: 0.09, duration: 0.38, attack: 0.05 });
      break;
    case 'okay':
      playPopSound(1.05);
      break;
    case 'sad':
      // Gentle warm comforting bell descending slowly
      playTone(ctx, { freq: 440, type: 'sine', gain: 0.075, duration: 0.28, attack: 0.03 });
      playTone(ctx, { freq: 349.23, type: 'sine', gain: 0.07, startOffset: 0.16, duration: 0.36, attack: 0.04 });
      break;
    case 'angry':
      // Cute comic soft puff-boing
      playTone(ctx, { freq: 260, endFreq: 190, type: 'triangle', gain: 0.09, duration: 0.16 });
      playTone(ctx, { freq: 310, endFreq: 240, type: 'sine', gain: 0.07, startOffset: 0.1, duration: 0.16 });
      break;
    case 'anxious':
      playTone(ctx, { freq: 420, endFreq: 490, type: 'sine', gain: 0.065, duration: 0.18, attack: 0.03 });
      playTone(ctx, { freq: 490, endFreq: 440, type: 'sine', gain: 0.055, startOffset: 0.14, duration: 0.22, attack: 0.03 });
      break;
    case 'confused':
      playTone(ctx, { freq: 392, endFreq: 523, type: 'triangle', gain: 0.08, duration: 0.14 });
      playTone(ctx, { freq: 466, endFreq: 370, type: 'triangle', gain: 0.07, startOffset: 0.13, duration: 0.2 });
      break;
  }
}

/** Crisp cute toggle click */
export function playToggleSound(on: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (on) {
    playTone(ctx, { freq: 440, endFreq: 660, type: 'sine', gain: 0.08, duration: 0.1 });
  } else {
    playTone(ctx, { freq: 520, endFreq: 330, type: 'sine', gain: 0.06, duration: 0.1 });
  }
}

/**
 * Installs a lightweight listener so any interactive button, tab, or 3D card
 * automatically plays a soft, joyful tactile pop on click — unless marked
 * `data-sfx="custom"` or `data-sfx="silent"` (e.g. EduStory audio player controls).
 */
export function installGlobal3DSoundListener(): () => void {
  const handler = (ev: MouseEvent) => {
    if (!sfxEnabled) return;
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const el = target.closest('button, a, [role="button"], .card-3d, label') as HTMLElement | null;
    if (!el) return;
    if (el.dataset.sfx === 'custom' || el.dataset.sfx === 'silent') return;
    if ((el as HTMLButtonElement).disabled) return;
    const now = performance.now();
    if (now - lastGlobalPlayMs < 75) return;
    lastGlobalPlayMs = now;
    const shift = 0.92 + Math.random() * 0.22;
    playPopSound(shift);
  };
  document.addEventListener('click', handler, false);
  return () => document.removeEventListener('click', handler, false);
}
