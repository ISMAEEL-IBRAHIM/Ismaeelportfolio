import { useEffect, useRef, useState } from 'react';
import { Assemble } from './Bits.jsx';
import { audio } from '../lib/audio.js';
import { reduced } from '../hooks/useInView.js';

/* Browsers only allow sound after a click, so the entry screen earns its place:
   it asks before anything plays. */
export default function Gate({ onStart, onGone }) {
  const [phase, setPhase] = useState(() => (reduced() ? 4 : 0));
  const [leaving, setLeaving] = useState(false);
  const first = useRef(null);

  useEffect(() => {
    if (reduced()) return undefined;
    const t = [[60, 1], [1050, 2], [1400, 3], [1800, 4]].map(([ms, p]) => setTimeout(() => setPhase(p), ms));
    return () => t.forEach(clearTimeout);
  }, []);
  useEffect(() => { import('../lib/introScene.js').catch(() => {}); }, []); // fetch the film while they decide
  useEffect(() => { if (phase === 4) first.current?.focus({ preventScroll: true }); }, [phase]);

  const enter = (sound) => {
    if (leaving) return;
    audio.set(sound); audio.play('enter');
    setLeaving(true);
    onStart(); setTimeout(onGone, reduced() ? 0 : 620);
  };

  return (
    <div className={`gate p${phase} ${leaving ? 'leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Enter the site"
      onKeyDown={(e) => { if (e.key === 'Escape') enter(false); }}>
      <div className="gate-left">
        <div className="ticker-v" aria-hidden="true"><span>{'SAP → MBA → Software → '.repeat(10)}</span></div>
        <div className="gate-brand">
          <p className="wordmark"><Assemble go={phase > 0} delay={150}>ISMAEEL</Assemble><br /><Assemble go={phase > 0} delay={300}>IBRAHIM</Assemble></p>
          <p className="gate-sub">MBA candidate and aspiring SAP consultant</p>
        </div>
      </div>
      <div className="gate-right">
        <svg className="gate-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L100 100M100 0L0 100M0 0H100V100H0Z" /></svg>
        <b className="gate-bang" aria-hidden="true">!</b>
        <div className="gate-form">
          <p className="tag">Sound</p>
          <p className="gate-q">This site was built to be heard.</p>
          <button ref={first} className="bar solid" onClick={() => enter(true)}>Enter with sound <Tri /></button>
          <button className="bar line" onClick={() => enter(false)}>Enter silent <Tri /></button>
        </div>
      </div>
    </div>
  );
}
export const Tri = () => <svg className="tri" width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><path d="M0 0l9 5-9 5z" fill="currentColor" /></svg>;
