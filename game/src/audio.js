// Lullock — the sound: a soft synth pad that quiets as the night dims, and a
// single gentle chime when a dream star settles. Everything is synthesized in
// the browser; no audio file is loaded. Sound starts only after a gesture.
import { DIM } from './config.js';

let ctx = null;
let padGain = null;
let masterGain = null;
let padStarted = false;
let muted = false;
/** The pad's level before dimming, and how much each settle quiets it. */
const PAD_LEVEL = 0.14;

export function unlockAudio() {
  ensure();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  masterGain = ctx.createGain();
  masterGain.gain.value = muted ? 0 : 1;
  masterGain.connect(ctx.destination);
  padGain = ctx.createGain();
  padGain.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 750;
  padGain.connect(filter);
  filter.connect(masterGain);
  return ctx;
}

/** Start the pad: a slow C major seventh, four soft triangle voices. */
export function startPad() {
  const ac = ensure();
  if (!ac || padStarted) return;
  padStarted = true;
  const notes = [261.63, 329.63, 392.0, 493.88];
  for (const freq of notes) {
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * 6;
    const g = ac.createGain();
    g.gain.value = 0.25;
    osc.connect(g);
    g.connect(padGain);
    osc.start();
  }
  padGain.gain.linearRampToValueAtTime(PAD_LEVEL, ac.currentTime + 4);
}

/** The pad quiets a step with each settle, smoothly, never in a jump. */
export function setDim(dim) {
  if (!ctx || !padGain) return;
  const level = PAD_LEVEL * (1 - dim * DIM.padPerSettle);
  padGain.gain.linearRampToValueAtTime(Math.max(0.02, level), ctx.currentTime + 2.5);
}

/** One soft chime: two high sines, a breath apart, fading slowly away. */
export function chime() {
  const ac = ensure();
  if (!ac) return;
  const notes = [880.0, 659.25];
  notes.forEach((freq, i) => {
    const t0 = ac.currentTime + i * 0.18;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.11, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
    osc.connect(g);
    g.connect(masterGain ?? ac.destination);
    osc.start(t0);
    osc.stop(t0 + 2);
  });
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (ctx && masterGain) masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.1);
  return muted;
}
