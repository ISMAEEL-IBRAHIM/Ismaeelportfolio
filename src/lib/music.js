/* An original piece, generated live. Three bell loops of 7, 11 and 5 notes
   drift against each other over slow open chords. Layers open with intensity:
   -1 chords only, 0 bells, 1 bass, 2 beat, 3 hats and third bell, 4 everything. */
const STEP = 60 / 132 / 4;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const CHORDS = [[40, 52, 59, 66, 71], [36, 55, 59, 64, 71], [45, 52, 60, 64, 71], [38, 57, 64, 66, 69]];
const BELLS = [
  { layer: 'bellA', every: 3, notes: [76, 71, 0, 78, 74, 0, 83], v: 0.05 },
  { layer: 'bellB', every: 4, notes: [88, 0, 83, 0, 90, 86, 0, 83, 0, 0, 95], v: 0.026 },
  { layer: 'bellC', every: 2, notes: [95, 0, 90, 98, 0], v: 0.016 },
];
const LEVELS = { pad: [1, 0.9, 0.85, 0.75, 0.7, 0.7], bellA: [0, 1, 1, 1, 1, 1], bellB: [0, 0, 0.8, 1, 1, 1], bellC: [0, 0, 0, 0, 0.9, 1], bass: [0, 0, 0.8, 1, 1, 1], kick: [0, 0, 0, 1, 1, 1], hat: [0, 0, 0, 0, 0.8, 1], rim: [0, 0, 0, 0, 0, 1] };

export function reverb(ctx, seconds = 2.8) {
  const n = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * (1 - i / n) ** 3; } }
  const v = ctx.createConvolver(); v.buffer = b; return v;
}

export function createMusic(ctx, out, room, noise) {
  const L = {}; const pump = ctx.createGain(); pump.connect(out);
  Object.keys(LEVELS).forEach((k) => { L[k] = ctx.createGain(); L[k].gain.value = 0; L[k].connect(k === 'pad' || k === 'bass' ? pump : out); });
  ['bellA', 'bellB', 'bellC', 'pad', 'rim'].forEach((k) => { const s = ctx.createGain(); s.gain.value = k === 'pad' ? 0.35 : 0.7; L[k].connect(s).connect(room); });
  let step = 0, next = 0, timer, level = -1;

  const shape = (t, v, a, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; };
  function osc(type, f, t, d, g, to) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + 0.11); o.connect(g); o.start(t); o.stop(t + d); }
  function bell(n, t, v, k) { const g = shape(t, v, 0.003, 0.9), h = shape(t, v * 0.35, 0.002, 0.16); g.connect(L[k]); h.connect(L[k]); osc('sine', hz(n) * 1.003, t, 1, g); osc('sine', hz(n) * 2.76, t, 0.25, h); }
  function pad(notes, t, len) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.4;
    f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1300, t + len * 0.5); f.frequency.linearRampToValueAtTime(420, t + len + 2);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 1.8); g.gain.setValueAtTime(0.03, t + len - 0.6); g.gain.linearRampToValueAtTime(0, t + len + 2);
    f.connect(g).connect(L.pad);
    notes.slice(1).forEach((n) => [-5, 6].forEach((c) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + len + 2.1); }));
    const s = ctx.createGain(); s.gain.setValueAtTime(0, t); s.gain.linearRampToValueAtTime(0.09, t + 1); s.gain.setValueAtTime(0.09, t + len - 0.5); s.gain.linearRampToValueAtTime(0, t + len + 0.6); s.connect(L.pad);
    const o = ctx.createOscillator(); o.frequency.value = hz(notes[0]); o.connect(s); o.start(t); o.stop(t + len + 0.7);
  }
  function hit(k, t, v, d, f) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = shape(t, v, 0.001, d); s.buffer = noise; b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.value = f; s.connect(b).connect(g).connect(L[k]); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); }

  function play(i, t) {
    const bar = 64, chord = CHORDS[Math.floor(i / bar) % CHORDS.length];
    if (i % bar === 0) pad(chord, t, bar * STEP);
    BELLS.forEach((b) => { if (i % b.every === 0 && L[b.layer].gain.value > 0.01) { const n = b.notes[(i / b.every) % b.notes.length]; if (n) bell(n, t, b.v * (0.75 + Math.random() * 0.25), b.layer); } });
    if (level >= 1 && [0, 6, 11].includes(i % 16)) { const g = shape(t, 0.13, 0.01, 0.26); g.connect(L.bass); osc('triangle', hz(chord[0]), t, 0.3, g); }
    if (level >= 2 && i % 8 === 0) {
      const g = shape(t, 0.34, 0.002, 0.24); g.connect(L.kick); osc('sine', 118, t, 0.28, g, 44);
      pump.gain.setValueAtTime(0.55, t); pump.gain.linearRampToValueAtTime(1, t + STEP * 5);
    }
    if (level >= 3) { if (i % 4 === 2) hit('hat', t, 0.05, 0.045, 8200); else if (i % 2 === 1 && Math.random() < 0.55) hit('hat', t, 0.02, 0.02, 8800); }
    if (level >= 4 && i % 16 === 12) hit('rim', t, 0.16, 0.05, 1900);
  }
  function run() { if (next < ctx.currentTime) next = ctx.currentTime + 0.05; while (next < ctx.currentTime + 0.3) { play(step, next); step++; next += STEP; } }
  function intensity(v, glide = 0.9) { level = v; Object.entries(LEVELS).forEach(([k, a]) => L[k].gain.setTargetAtTime(a[v + 1], ctx.currentTime, glide)); }
  intensity(-1, 0.5);
  return { intensity, start() { clearInterval(timer); run(); timer = setInterval(run, 90); }, stop() { clearInterval(timer); }, restart() { step = 0; next = 0; }, get level() { return level; } };
}
