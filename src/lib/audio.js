import { createMusic, reverb } from './music.js';

/* Original synthesised sound. No samples, no recordings. */
let ctx, master, amb, fx, echo, room, noise, music, mood = -1;
let on = false;
const subs = new Set();
const PINGS = [317, 469, 563, 718, 951, 1127, 1439, 1909, 2543];

function init() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14; limiter.ratio.value = 8;
  limiter.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 0; master.connect(limiter);
  amb = ctx.createGain(); amb.gain.value = 0.8; amb.connect(master);
  fx = ctx.createGain(); fx.gain.value = 0.8;
  const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 9000; // no harsh top end
  fx.connect(soft).connect(master);
  echo = ctx.createDelay(1); echo.delayTime.value = 0.34;
  const fb = ctx.createGain(); fb.gain.value = 0.42;
  const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2600;
  echo.connect(damp).connect(fb).connect(echo); damp.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  room = reverb(ctx); const wet = ctx.createGain(); wet.gain.value = 0.9; room.connect(wet).connect(master);
  music = createMusic(ctx, amb, room, noise); music.intensity(mood, 0.4);
}

// hold keeps the level steady before release, for glides and horns
const env = (g, t, peak, a, d, hold) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  if (hold) g.gain.setValueAtTime(peak, t + a + d * 0.75);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
function tone({ f, to, d = 0.08, v = 0.1, type = 'square', at = 0, wet = 0, out = fx, a = 0.002, hold }) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, a, d, hold); o.connect(g).connect(out);
  if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w).connect(echo); }
  o.start(t); o.stop(t + d + 0.05);
}
function hiss({ f = 2000, to, q = 1, d = 0.1, v = 0.15, at = 0, type = 'bandpass', a = 0.002 }) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
  if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, a, d); s.connect(b).connect(g).connect(fx); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
}

// a soft tone into the room, for warmth
function soft(f, v, d, a = 0.02) {
  const t = ctx.currentTime, g = ctx.createGain(), s = ctx.createGain(); env(g, t, v, a, d); s.gain.value = 0.8;
  [-4, 4].forEach((c) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = c; o.connect(g); o.start(t); o.stop(t + a + d + 0.1); });
  g.connect(fx); g.connect(s).connect(room);
}

const SOUNDS = {
  tick: () => { tone({ f: 1900 + Math.random() * 160, d: 0.018, v: 0.035 }); hiss({ f: 5200, d: 0.012, v: 0.05 }); },
  type: () => { hiss({ f: 2600 + Math.random() * 1400, q: 3, d: 0.022, v: 0.16 }); tone({ f: 240, to: 150, d: 0.02, v: 0.05 }); },
  select: () => { tone({ f: 150, to: 52, d: 0.13, v: 0.3, type: 'sine' }); tone({ f: 951, d: 0.05, v: 0.05, wet: 0.5 }); hiss({ f: 3200, d: 0.025, v: 0.2 }); },
  clunk: () => { tone({ f: 92, to: 38, d: 0.32, v: 0.42, type: 'sine' }); hiss({ f: 620, q: 2, d: 0.09, v: 0.3 }); hiss({ f: 2400, d: 0.03, v: 0.14, at: 0.07 }); tone({ f: 317, d: 0.4, v: 0.03, type: 'triangle', wet: 0.6 }); },
  // a short burst of air with a flutter inside it
  wipe: () => { hiss({ f: 4600, q: 0.45, d: 0.16, v: 0.16, a: 0.02 }); [0.05, 0.085, 0.12].forEach((at) => hiss({ f: 5000, q: 0.5, d: 0.014, v: 0.4, at })); tone({ f: 70, to: 44, d: 0.18, v: 0.22, type: 'sine' }); },
  // nine dry ticks, evenly spaced
  load: () => { for (let i = 0; i < 9; i++) hiss({ f: 4800, q: 0.5, d: 0.012, v: 0.22, at: i * 0.082 }); },
  // rising glide with its octave
  sweep: () => [[2250, 3250, 0.05], [4500, 6450, 0.055], [6750, 9700, 0.012]].forEach(([f, to, v]) => tone({ f, to, d: 0.84, v, type: 'sine', a: 0.03, hold: true })),
  // a rattle of clicks as a panel lands
  slam: () => { tone({ f: 96, to: 40, d: 0.24, v: 0.36, type: 'sine' }); [0, 0.05, 0.09, 0.13, 0.22, 0.26].forEach((at, i) => { hiss({ f: [1700, 4200, 2600, 5000, 2300, 3400][i], q: 0.5, d: 0.02, v: i === 2 ? 0.5 : 0.28, at }); }); },
  charge: () => [[2750, 5450], [3450, 6500]].forEach(([f, to]) => tone({ f, to, d: 1.15, v: 0.016, type: 'sine', a: 0.1, hold: true })),
  fall: () => tone({ f: 5600, to: 5050, d: 0.28, v: 0.045, type: 'sine', a: 0.01, wet: 0.3 }),
  enter: () => { SOUNDS.slam(); SOUNDS.sweep(); },
  stamp: () => { tone({ f: 120, to: 34, d: 0.25, v: 0.5, type: 'sine' }); hiss({ f: 1100, q: 0.7, d: 0.06, v: 0.4 }); },
  place: (n = 0) => { tone({ f: 104, to: 40, d: 0.22, v: 0.4, type: 'sine' }); hiss({ f: 700 + (n % 8) * 60, q: 2, d: 0.07, v: 0.28 }); },
  slice: () => { hiss({ f: 4200, to: 900, q: 2, d: 0.16, v: 0.2 }); tone({ f: 210, to: 90, d: 0.12, v: 0.05, type: 'sawtooth' }); },
  perfect: (n = 1) => { const f = PINGS[Math.min(n, PINGS.length) - 1]; tone({ f, d: 0.5, v: 0.1, type: 'triangle', wet: 0.7 }); tone({ f: f * 1.5, d: 0.35, v: 0.04, type: 'sine', at: 0.05, wet: 0.6 }); },
  lost: () => { tone({ f: 190, to: 31, d: 1.1, v: 0.34, type: 'sawtooth' }); [0.25, 0.5, 0.7].forEach((at) => hiss({ f: 500, q: 1, d: 0.12, v: 0.3, at })); },
  // a deep, round landing with a warm tail
  land: (n = 0) => { tone({ f: 88, to: 33, d: 0.75, v: 0.62, type: 'sine', a: 0.004 }); SOUNDS.slam(); [164.8, 246.9, 370][n] && soft([164.8, 246.9, 370][n], 0.09, 1.6); },
  bloom: () => { [82.4, 164.8, 246.9, 370, 493.9, 659.3, 987.8].forEach((f, i) => soft(f, i < 2 ? 0.11 : 0.055, 4.2, 0.35 + i * 0.05)); },
  latch: () => { hiss({ f: 1500, q: 1.5, d: 0.05, v: 0.4 }); tone({ f: 180, to: 80, d: 0.1, v: 0.2, type: 'square' }); hiss({ f: 2600, q: 1.5, d: 0.04, v: 0.35, at: 0.16 }); tone({ f: 130, to: 60, d: 0.14, v: 0.25, type: 'square', at: 0.16 }); },
  doors: () => { hiss({ f: 240, to: 1500, q: 0.7, d: 1, v: 0.3, a: 0.25 }); tone({ f: 46, to: 72, d: 1, v: 0.3, type: 'sine', a: 0.2 }); },
  success: () => [563, 718, 1127].forEach((f, i) => tone({ f, d: 0.35, v: 0.07, type: 'triangle', at: i * 0.1, wet: 0.6 })),
  error: () => [0, 0.16].forEach((at) => tone({ f: 108, d: 0.12, v: 0.16, type: 'sawtooth', at })),
  alarm: () => {
    [0, 0.72, 1.44].forEach((at) => { [[387, 0.11], [774, 0.045], [1161, 0.075]].forEach(([f, v]) => tone({ f, d: 0.42, v, type: 'triangle', a: 0.05, at, hold: true })); tone({ f: 53, d: 0.4, v: 0.32, type: 'sine', at }); });
    for (let i = 0; i < 6; i++) tone({ f: 10050, to: 9700, d: 0.05, v: 0.035, type: 'sine', at: 0.05 + i * 0.34 });
  },
};

function sync() {
  if (!ctx) return;
  const live = on && !document.hidden;
  if (live) { ctx.resume(); music.start(); } else music.stop();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(live ? 0.75 : 0, ctx.currentTime, live ? 0.25 : 0.05);
  if (!live) setTimeout(() => { if (!(on && !document.hidden)) ctx.suspend(); }, 400);
}
document.addEventListener('visibilitychange', sync);

export const audio = {
  get on() { return on; },
  set(v) { on = v; if (v) init(); sync(); subs.forEach((f) => f()); },
  play(name, arg) { if (on && ctx && !document.hidden) SOUNDS[name]?.(arg); },
  // how full the music is, from -1 to 4
  mood(v, glide) { if (v === mood) return; mood = v; music?.intensity(v, glide); },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  /* level is only read by tests */
  get debug() { return { ctx, master, amb, music }; },
};
export const play = (n, arg) => audio.play(n, arg);
