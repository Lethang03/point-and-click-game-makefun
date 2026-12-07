// Synthesised sound: every note is drawn by the Web Audio API, so the game
// ships no audio files and makes no network request. Sounds start only
// after the player's first click (browsers require a gesture).

let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.08);
}

export function playStep() {
  tone(140, 0.05, 'sine', 0.03);
}

export function playPluck() {
  tone(520, 0.18, 'triangle', 0.12);
  tone(780, 0.22, 'sine', 0.07, 0.04);
}

export function playChime() {
  // The wind chime: a little pentatonic run, the song that calls fireflies.
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  notes.forEach((f, i) => tone(f, 0.9, 'sine', 0.09, i * 0.09));
  tone(1567.98, 1.2, 'sine', 0.04, 0.5);
}

export function playSuccess() {
  // Three lanterns lit: a warm rising arpeggio.
  [392.0, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.11));
}

export function playPop() {
  tone(300, 0.12, 'sine', 0.1, 0, 720);
}

export function playThud() {
  tone(90, 0.15, 'sine', 0.14, 0, 55);
}

export function playMeow() {
  tone(620, 0.16, 'sawtooth', 0.035, 0, 880);
  tone(880, 0.2, 'sawtooth', 0.03, 0.14, 540);
}
