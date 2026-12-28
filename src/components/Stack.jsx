import { useCallback, useEffect, useRef, useState } from 'react';
import { createStack } from '../lib/stack.js';
import { useSound } from '../hooks/useSound.jsx';
import { audio } from '../lib/audio.js';
import { reduced } from '../hooks/useInView.js';
import { Tri } from './Gate.jsx';

const load = () => { try { return Math.max(0, parseInt(localStorage.getItem('stackBest'), 10) || 0); } catch { return 0; } };
const plural = (n) => `${n} container${n === 1 ? '' : 's'}`;

export default function Stack({ onClose }) {
  const root = useRef(null), cv = useRef(null), game = useRef(null), go = useRef(null);
  const { on, toggle, play } = useSound();
  const [mode, setMode] = useState('idle');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(load);
  const [record, setRecord] = useState(false);
  const bestRef = useRef(best);

  useEffect(() => {
    try {
      game.current = createStack(cv.current, {
        sound: play, still: reduced(),
        onScore: (n, c) => { setScore(n); setCombo(c); audio.mood(Math.min(4, 1 + Math.floor(n / 4))); },
        onOver: (n) => {
          const up = n > bestRef.current; setRecord(up);
          if (up) { bestRef.current = n; setBest(n); try { localStorage.setItem('stackBest', String(n)); } catch { /* private mode */ } }
          setMode('over'); audio.mood(0, 0.4);
        },
      });
    } catch { setMode('failed'); }
    return () => { game.current?.dispose(); game.current = null; };
  }, [play]);

  useEffect(() => {
    if (mode === 'play') { root.current.focus(); return undefined; }
    // a late tap meant for the stack should not restart the game
    const t = setTimeout(() => go.current?.focus(), mode === 'over' ? 500 : 0);
    return () => clearTimeout(t);
  }, [mode]);

  const start = useCallback(() => { setScore(0); setCombo(0); setMode('play'); audio.mood(1); play('clunk'); game.current?.start(); }, [play]);

  const key = (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) game.current?.press(); }
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [...root.current.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  };

  return (
    <div className={`stack ${mode}`} ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Stack, a container game" onKeyDown={key}
      onPointerDown={(e) => { if (!e.target.closest('button') && e.button === 0) game.current?.press(); }}>
      <canvas ref={cv} aria-hidden="true" />
      <div className="stack-top">
        <button className="chip" aria-pressed={on} onClick={toggle}>Sound {on ? 'on' : 'off'}</button>
        <button className="chip" onClick={onClose}>Close</button>
      </div>
      {mode === 'play' && (
        <div className="stack-hud">
          <b key={score}>{score}</b>
          <span>Best {best}</span>
          {combo > 0 && <span className="tag" key={`c${combo}`}>{combo >= 3 ? 'Clean. Width restored' : `Clean ×${combo}`}</span>}
          {score === 0 && <p className="stack-hint">Press Space, click or tap to drop</p>}
        </div>
      )}
      {mode !== 'play' && (
        <div className="stack-card" role="status">
          {mode === 'idle' && <><p className="tag">Yard control</p><h2>STACK</h2><p>The breach knocked the yard over. Drop each container on the last one. Whatever hangs over is lost. Three clean drops in a row win width back.</p></>}
          {mode === 'over' && <><p className="tag">{record ? 'New best' : 'Stack lost'}</p><h2>{score}</h2><p>You stacked {plural(score)}. {record ? 'That is your best so far.' : `Your best is ${best}.`}</p></>}
          {mode === 'failed' && <><p className="tag">Unavailable</p><h2>STACK</h2><p>This game needs 3D graphics, and this browser has them turned off.</p></>}
          {mode === 'failed'
            ? <button ref={go} className="bar signal" onClick={onClose}>Back to the site<Tri /></button>
            : <button ref={go} className="bar signal" onClick={start}>{mode === 'over' ? 'Stack again' : 'Start'}<Tri /></button>}
        </div>
      )}
    </div>
  );
}
