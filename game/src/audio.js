// audio.js — suara sederhana dari WebAudio, semua di-generate di kode.
// Tanpa file suara, tanpa network. Diam total bila AudioContext tidak ada
// atau belum ada gestur pengguna (browser memblokir autoplay).

let ctx = null;

export function ensureAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch (_e) { ctx = null; }
  return ctx;
}

function blip(freq, dur, type, gainValue) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch (_e) { /* suara opsional: gagal = diam */ }
}

export function playClick() { blip(660, 0.07, 'sine', 0.08); }
export function playPickup() { blip(520, 0.09, 'triangle', 0.1); blip(780, 0.12, 'triangle', 0.08); }
export function playUnlock() { blip(392, 0.1, 'square', 0.05); blip(523, 0.14, 'square', 0.05); }
export function playSquawk() { blip(880, 0.08, 'sawtooth', 0.05); blip(700, 0.1, 'sawtooth', 0.05); }
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'triangle', 0.1), i * 140));
}
