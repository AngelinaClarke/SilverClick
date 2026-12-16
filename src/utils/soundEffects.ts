/**
 * SilverClick Audio & Haptic Feedback Engine
 * Provides subtle, high-legibility acoustic and haptic cues for senior learners
 * and users with partial vision across the simulated smartphone sandbox.
 */

const STORAGE_KEY = "silverclick_sound_feedback_enabled";

let audioCtx: AudioContext | null = null;
const listeners = new Set<(enabled: boolean) => void>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isSoundFeedbackEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === "true";
  } catch {
    return true;
  }
}

export function setSoundFeedbackEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage restrictions
  }
  listeners.forEach((fn) => fn(enabled));
}

export function subscribeSoundFeedback(cb: (enabled: boolean) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/**
 * Triggers safe vibration if supported by device and permitted in iframe
 */
export function triggerHaptic(type: "tap" | "success" | "warning"): void {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  try {
    if (type === "tap") {
      navigator.vibrate(12);
    } else if (type === "success") {
      navigator.vibrate([25, 40, 30]);
    } else if (type === "warning") {
      navigator.vibrate([45, 35, 45]);
    }
  } catch {
    // Some browser environments restrict vibration
  }
}

/**
 * Soft, crisp tactile click for app icons, buttons and keypad taps
 */
export function playKeypadClick(): void {
  triggerHaptic("tap");
  if (!isSoundFeedbackEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.02);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // AudioContext might be blocked or inactive
  }
}

/**
 * Cheerful ascending melodic chime when completing a step or drill successfully
 */
export function playSuccessChime(): void {
  triggerHaptic("success");
  if (!isSoundFeedbackEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      const startTime = now + idx * 0.08;
      const duration = 0.22;

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch {
    // AudioContext error handling
  }
}

/**
 * Gentle warning buzzer for an incorrect choice or simulated scam attempt
 */
export function playWarningBuzzer(): void {
  triggerHaptic("warning");
  if (!isSoundFeedbackEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.18);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
  } catch {
    // AudioContext error handling
  }
}
