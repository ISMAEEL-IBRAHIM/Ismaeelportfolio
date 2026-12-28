import { useEffect, useRef, useState } from 'react';
import { Assemble } from './Bits.jsx';
import { Tri } from './Gate.jsx';
import Portrait from './Portrait.jsx';
import { SCREENS } from '../lib/data.js';
import { reduced } from '../hooks/useInView.js';
import { play } from '../lib/audio.js';

export function Tiles() {
  const [lit, setLit] = useState([]);
  useEffect(() => {
    if (reduced()) return undefined;
    const t = setInterval(() => { if (!document.hidden && window.scrollY < window.innerHeight) setLit(Array.from({ length: 3 }, () => Math.floor(Math.random() * 24))); }, 900);
    return () => clearInterval(t);
  }, []);
  return <div className="tiles" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} className={lit.includes(i) ? 'lit' : ''} />)}</div>;
}

export function MenuBars({ go, onPick }) {
  const [hot, setHot] = useState(-1);
  return (
    <ul className={`menu ${go ? 'go' : ''}`} onPointerLeave={() => setHot(-1)}>
      {SCREENS.map((s, i) => (
        <li key={s.id} style={{ '--i': i }}>
          <a className={`bar ${hot === i ? 'hot' : ''}`} href={`#${s.id}`}
            onPointerEnter={(e) => { if (e.pointerType !== 'touch') { setHot(i); play('tick'); } }} onFocus={() => setHot(i)}
            onClick={(e) => { e.preventDefault(); onPick(s.id); }}>{s.label}<Tri /></a>
        </li>
      ))}
    </ul>
  );
}

export default function Hero({ go, navigate }) {
  const crosses = useRef([[53, 56], [53, 86]]);
  return (
    <section id="hero" className="hero" aria-label="Introduction">
      <Tiles />
      {crosses.current.map(([x, y], i) => <i key={i} className="cross" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -1.7}s` }} aria-hidden="true" />)}
      <div className="hero-copy">
        <h1><Assemble go={go}>ISMAEEL</Assemble><br /><Assemble go={go} delay={160}>IBRAHIM</Assemble></h1>
        <p className="lede">MBA candidate and aspiring SAP consultant. Founder of IZZZ Systems. I take an order from first entry to final invoice, and software from requirement to release.</p>
        <nav aria-label="Sections"><MenuBars go={go} onPick={navigate} /></nav>
      </div>
      <Portrait go={go} />
    </section>
  );
}
