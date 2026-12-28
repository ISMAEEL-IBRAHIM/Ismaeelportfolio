import { useCallback, useEffect, useRef, useState } from 'react';
import { Assemble } from './Bits.jsx';
import { audio, play } from '../lib/audio.js';

/* The film between the entry screen and the site. Skippable at any point. */
export default function Intro({ onReveal, onDone }) {
  const cv = useRef(null), skipBtn = useRef(null);
  const [word, setWord] = useState('');
  const [brand, setBrand] = useState(false);
  const [doors, setDoors] = useState(''); // '', shut, latch, open
  const cb = useRef({}); cb.current = { onReveal, onDone };
  const jump = useRef(() => {});

  useEffect(() => {
    let scene, raf = 0, dead = false, t = 0, last = 0, C, parts, queue = [];
    const finish = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); cb.current.onReveal(); cb.current.onDone(); };
    const frame = (now) => {
      if (dead) return; raf = requestAnimationFrame(frame);
      t += Math.min(0.05, (now - (last || now)) / 1000); last = now;
      while (queue.length && queue[0][0] <= t) queue.shift()[1]();
      if (t < C.open) scene?.render(t);
    };
    const timeout = setTimeout(finish, 6000); // never hold anyone at a blank screen
    jump.current = () => { // skipping still opens the doors
      if (!C || t >= C.shut) return;
      queue = queue.filter(([at]) => at >= C.shut); t = C.shut;
    };
    (async () => {
      try {
        const m = await import('../lib/introScene.js'); C = m.CUE; parts = m.PARTS;
        await document.fonts?.load('800 80px "Archivo Variable"').catch(() => {});
        if (dead) return; scene = await m.createIntro(cv.current); if (dead) { scene.dispose(); return; }
      } catch { finish(); return; }
      clearTimeout(timeout);
      queue = [
        [0.05, () => play('sweep')],
        ...C.land.map((at, i) => [at, () => { setWord(parts[i]); play('land', i); }]),
        [C.front[0], () => setWord('')],
        ...C.turn.map((at) => [at + 0.12, () => play('wipe')]),
        [C.brand, () => { setBrand(true); play('bloom'); }],
        [C.push[0], () => { setBrand(false); play('charge'); }],
        [C.shut, () => { setWord(''); setBrand(false); setDoors('shut'); play('slam'); }],
        [C.latch, () => { setDoors('latch'); play('latch'); }],
        [C.open, () => { setDoors('open'); play('doors'); audio.mood(0, 0.6); }],
        [C.reveal, () => cb.current.onReveal()],
        [C.end, finish],
      ];
      scene.render(0); raf = requestAnimationFrame(frame);
    })();
    skipBtn.current.focus({ preventScroll: true });
    return () => { dead = true; clearTimeout(timeout); cancelAnimationFrame(raf); scene?.dispose(); };
  }, []);
  const skip = useCallback(() => jump.current(), []);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') skip(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [skip]);

  return (
    <div className={`intro ${doors && 'd-' + doors}`} role="dialog" aria-modal="true" aria-label="Introduction">
      <canvas ref={cv} aria-hidden="true" />
      <div className="intro-words" aria-hidden="true">{word && <b key={word}>{word}</b>}</div>
      <div className={`intro-brand ${brand ? 'on' : ''}`}><p className="wordmark"><Assemble go={brand}>ISMAEEL IBRAHIM</Assemble></p><p>MBA candidate and aspiring SAP consultant</p></div>
      <div className="doors" aria-hidden="true">{[['l', 'ISMAEEL'], ['r', 'IBRAHIM']].map(([s, n]) => <div key={s} className={`door ${s}`}><i /><i /><span>{n}</span></div>)}</div>
      <button className="chip intro-skip" ref={skipBtn} onClick={skip}>Skip intro</button>
    </div>
  );
}
