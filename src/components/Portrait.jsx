import { useEffect, useRef, useState } from 'react';
import { base } from '../lib/data.js';
import { reduced } from '../hooks/useInView.js';
import { play } from '../lib/audio.js';

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const N = 200;

/* Portrait printed as black dither on signal. The cursor is a lens onto the photo. */
export default function Portrait({ go }) {
  const cv = useRef(null);
  const lens = useRef({ x: 0.5, y: 0.4, r: 0, to: 0 });
  const [open, setOpen] = useState(false);
  const openRef = useRef(false); openRef.current = open;
  const kick = useRef(() => {});

  useEffect(() => {
    const c = cv.current, g = c.getContext('2d');
    const img = new Image(); let raf = 0, t0 = 0, lum, dead = false;
    const off = document.createElement('canvas'); off.width = off.height = N; const o = off.getContext('2d', { willReadFrequently: true });
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; };
    const print = (p) => {
      const im = o.createImageData(N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, th = (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
        const row = p * 1.35 - (y / N) * 0.35 - th * 0.4;
        if (row > 0.55 && lum[i] < th) { const k = i * 4; im.data[k] = 8; im.data[k + 1] = 9; im.data[k + 2] = 10; im.data[k + 3] = 255; }
      }
      o.putImageData(im, 0, 0);
    };
    let done = false;
    const frame = (t) => {
      raf = 0; if (dead) return;
      if (!t0) t0 = t;
      const p = reduced() ? 1 : Math.min(1, (t - t0) / 1300);
      if (!done) { print(p); done = p === 1; }
      const w = c.width, h = c.height, s = Math.max(w, h), x = (w - s) / 2, y = h - s, L = lens.current;
      const goal = openRef.current ? 1.5 : L.to;
      L.r += (goal - L.r) * (reduced() ? 1 : 0.16);
      g.fillStyle = '#FF2D00'; g.fillRect(0, 0, w, h);
      g.imageSmoothingEnabled = false; g.drawImage(off, x, y, s, s);
      if (L.r > 0.004) {
        g.save(); g.beginPath(); g.arc(L.x * w, L.y * h, L.r * s, 0, 7); g.clip();
        g.imageSmoothingEnabled = true; g.drawImage(img, x, y, s, s); g.restore();
        if (L.r < 0.6) { g.strokeStyle = '#08090A'; g.lineWidth = w / 180; g.beginPath(); g.arc(L.x * w, L.y * h, L.r * s, 0, 7); g.stroke(); }
      }
      if (!done || Math.abs(goal - L.r) > 0.002) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (lum && go && !raf) { raf = requestAnimationFrame(frame); } };
    kick.current = start;
    img.onload = () => {
      if (dead) return;
      size(); o.drawImage(img, 0, 0, N, N); const d = o.getImageData(0, 0, N, N).data;
      lum = Float32Array.from({ length: N * N }, (_, i) => {
        const l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; if (l > 0.78 && l < 0.985) return l - 0.2; // keep the white shirt visible
        return Math.min(1, Math.max(0, (l - 0.1) * 1.22));
      });
      start();
    };
    img.src = `${base}portrait.webp`;
    const ro = new ResizeObserver(() => { size(); start(); }); ro.observe(c);
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [go]);
  useEffect(() => { kick.current(); }, [open]);

  const move = (e) => {
    if (e.pointerType === 'touch') return;
    const r = cv.current.getBoundingClientRect(), L = lens.current;
    L.x = (e.clientX - r.left) / r.width; L.y = (e.clientY - r.top) / r.height; L.to = 0.17; L.r += 0.003; kick.current();
  };
  return (
    <button className="portrait" aria-pressed={open} aria-label="Portrait of Ismaeel Ibrahim. Show the full photo."
      onPointerMove={move} onPointerLeave={() => { lens.current.to = 0; kick.current(); }}
      onClick={() => { setOpen(!open); play('select'); }}>
      <canvas ref={cv} />
      <span className="chip">{open ? 'Print' : 'Develop'} photo</span>
    </button>
  );
}
