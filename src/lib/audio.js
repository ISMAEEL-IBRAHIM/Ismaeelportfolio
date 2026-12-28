/* Original synthesised sound. No samples, no recordings.
   A low drone, a slow uneven pulse and sparse metallic pings sit under
   short mechanical interface sounds. */
let ctx, master, amb, fx, echo, noise, timer;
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
  amb = ctx.createGain(); amb.gain.value = 0.5; amb.connect(master);
  fx = ctx.createGain(); fx.gain.value = 0.8; fx.connect(master);
  echo = ctx.createDelay(1); echo.delayTime.value = 0.34;
  const fb = ctx.createGain(); fb.gain.value = 0.42;
  const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2600;
  echo.connect(damp).connect(fb).connect(echo); damp.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  [[43, 0.16], [64.7, 0.09], [86.3, 0.07], [129.8, 0.022]].forEach(([f, g], i) => {
    const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f;
    const v = ctx.createGain(); v.gain.value = g;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.031;
    const lg = ctx.createGain(); lg.gain.value = g * 0.4;
    lfo.connect(lg).connect(v.gain); o.connect(v).connect(amb); o.start(); lfo.start();
  });
}

const env = (g, t, peak, a, d) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
function tone({ f, to, d = 0.08, v = 0.1, type = 'square', at = 0, wet = 0, out = fx, a = 0.002 }) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, a, d); o.connect(g).connect(out);
  if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w).connect(echo); }
  o.start(t); o.stop(t + d + 0.05);
}
function hiss({ f = 2000, to, q = 1, d = 0.1, v = 0.15, at = 0, type = 'bandpass', a = 0.002 }) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
  if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, a, d); s.connect(b).connect(g).connect(fx); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
}

const SOUNDS = {
  tick: () => { tone({ f: 1900 + Math.random() * 160, d: 0.018, v: 0.035 }); hiss({ f: 5200, d: 0.012, v: 0.05 }); },
  type: () => { hiss({ f: 2600 + Math.random() * 1400, q: 3, d: 0.022, v: 0.16 }); tone({ f: 240, to: 150, d: 0.02, v: 0.05 }); },
  select: () => { tone({ f: 150, to: 52, d: 0.13, v: 0.3, type: 'sine' }); tone({ f: 951, d: 0.05, v: 0.05, wet: 0.5 }); hiss({ f: 3200, d: 0.025, v: 0.2 }); },
  clunk: () => { tone({ f: 92, to: 38, d: 0.32, v: 0.42, type: 'sine' }); hiss({ f: 620, q: 2, d: 0.09, v: 0.3 }); hiss({ f: 2400, d: 0.03, v: 0.14, at: 0.07 }); tone({ f: 317, d: 0.4, v: 0.03, type: 'triangle', wet: 0.6 }); },
  wipe: () => { hiss({ f: 260, to: 5200, q: 1.4, d: 0.42, v: 0.22, a: 0.12 }); tone({ f: 58, to: 170, d: 0.4, v: 0.16, type: 'sawtooth', a: 0.1 }); },
  load: () => { for (let i = 0; i < 9; i++) tone({ f: 640 + i * 34, d: 0.016, v: 0.04, at: i * 0.055 }); },
  enter: () => { SOUNDS.clunk(); [469, 718, 1127].forEach((f, i) => tone({ f, d: 0.7, v: 0.05, type: 'sine', at: 0.1 + i * 0.11, wet: 0.7 })); },
  stamp: () => { tone({ f: 120, to: 34, d: 0.25, v: 0.5, type: 'sine' }); hiss({ f: 1100, q: 0.7, d: 0.06, v: 0.4 }); },
  place: (n = 0) => { tone({ f: 104, to: 40, d: 0.22, v: 0.4, type: 'sine' }); hiss({ f: 700 + (n % 8) * 60, q: 2, d: 0.07, v: 0.28 }); },
  slice: () => { hiss({ f: 4200, to: 900, q: 2, d: 0.16, v: 0.2 }); tone({ f: 210, to: 90, d: 0.12, v: 0.05, type: 'sawtooth' }); },
  perfect: (n = 1) => { const f = PINGS[Math.min(n, PINGS.length) - 1]; tone({ f, d: 0.5, v: 0.1, type: 'triangle', wet: 0.7 }); tone({ f: f * 1.5, d: 0.35, v: 0.04, type: 'sine', at: 0.05, wet: 0.6 }); },
  lost: () => { tone({ f: 190, to: 31, d: 1.1, v: 0.34, type: 'sawtooth' }); [0.25, 0.5, 0.7].forEach((at) => hiss({ f: 500, q: 1, d: 0.12, v: 0.3, at })); },
  success: () => [563, 718, 1127].forEach((f, i) => tone({ f, d: 0.35, v: 0.07, type: 'triangle', at: i * 0.1, wet: 0.6 })),
  error: () => [0, 0.16].forEach((at) => tone({ f: 108, d: 0.12, v: 0.16, type: 'sawtooth', at })),
  alarm: () => { for (let i = 0; i < 4; i++) { tone({ f: 440, to: 620, d: 0.26, v: 0.1, type: 'sawtooth', at: i * 0.5 }); tone({ f: 62, d: 0.3, v: 0.3, type: 'sine', at: i * 0.5 }); } },
};

const PULSE = [1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0];
let step = 0;
function beat() {
  if (PULSE[step % PULSE.length]) tone({ f: 74, to: 41, d: 0.3, v: 0.2, type: 'sine', out: amb, a: 0.008 });
  if (Math.random() < 0.26) {
    const f = PINGS[Math.floor(Math.random() * PINGS.length)];
    tone({ f, d: 0.5 + Math.random() * 0.7, v: 0.022, type: 'sine', out: amb, wet: 0.8 });
  }
  step++;
}
function sync() {
  if (!ctx) return;
  const live = on && !document.hidden;
  clearInterval(timer);
  if (live) { ctx.resume(); timer = setInterval(beat, 380); }
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(live ? 0.75 : 0, ctx.currentTime, live ? 0.25 : 0.05);
  if (!live) setTimeout(() => { if (!(on && !document.hidden)) ctx.suspend(); }, 400);
}
document.addEventListener('visibilitychange', sync);

export const audio = {
  get on() { return on; },
  set(v) { on = v; if (v) init(); sync(); subs.forEach((f) => f()); },
  play(name, arg) { if (on && ctx && !document.hidden) SOUNDS[name]?.(arg); },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  /* level is only read by tests */
  get debug() { return { ctx, master }; },
};
export const play = (n, arg) => audio.play(n, arg);
