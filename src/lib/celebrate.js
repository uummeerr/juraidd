import confetti from "canvas-confetti";

// Sounds are synthesised with the Web Audio API — no audio files to load.
let ctx = null;

/** Call from a click/tap handler: browsers only allow sound that starts from a user gesture. */
export function primeAudio() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone({ freq, to, at, dur, type = "triangle", peak = 1, out }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + dur);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function master(volume) {
  const out = ctx.createGain();
  out.gain.value = volume;
  out.connect(ctx.destination);
  return out;
}

/** Bright rising arpeggio with a sparkle on top. */
export function playSuccess() {
  if (!ctx) return;
  const out = master(0.2);
  const t = ctx.currentTime + 0.03;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone({ freq, at: t + i * 0.085, dur: 0.5, out }));
  tone({ freq: 1568, at: t + 0.4, dur: 0.9, type: "sine", peak: 0.7, out });
  tone({ freq: 2093, at: t + 0.48, dur: 1.0, type: "sine", peak: 0.5, out });
}

/** Short falling swoosh for the close. */
export function playWhoosh() {
  if (!ctx) return;
  const out = master(0.12);
  tone({ freq: 880, to: 160, at: ctx.currentTime + 0.01, dur: 0.32, type: "sine", out });
}

export function fireConfetti() {
  const base = {
    colors: ["#0000fe", "#7070ff", "#9999ff", "#ffffff", "#25d366"],
    disableForReducedMotion: true,
    zIndex: 200,
    ticks: 220,
  };
  confetti({ ...base, particleCount: 90, spread: 80, startVelocity: 48, origin: { x: 0.5, y: 0.65 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.8 } });
    confetti({ ...base, particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.8 } });
  }, 220);
}
