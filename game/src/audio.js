// audio.js — tiny WebAudio bleeps, created on the first user gesture.
// No audio files, no network: every sound is two oscillators and an envelope.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.07); },
  key() { tone(880, 0, 0.09, 'square', 0.045); },
  pickup() { tone(740, 0, 0.1, 'triangle'); tone(1108, 0.08, 0.14, 'triangle'); },
  unlock() {
    tone(523, 0, 0.12, 'triangle');
    tone(784, 0.1, 0.12, 'triangle');
    tone(1046, 0.2, 0.22, 'triangle');
  },
  denied() { tone(196, 0, 0.16, 'sawtooth', 0.06); tone(165, 0.12, 0.2, 'sawtooth', 0.06); },
  dialTick() { tone(1180, 0, 0.04, 'square', 0.035); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.13));
  },
};
