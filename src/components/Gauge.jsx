import { useEffect, useRef, useState } from 'react';
import { SCOPE } from '../lib/data.js';
import { Heading, Count } from './Bits.jsx';
import { play } from '../lib/audio.js';
import { reduced } from '../hooks/useInView.js';

export default function Gauge() {
  const svg = useRef(null);
  const [hot, setHot] = useState(-1);
  const hotRef = useRef(-1); hotRef.current = hot;

  useEffect(() => {
    const bodies = [...svg.current.querySelectorAll('.body')], beam = svg.current.querySelector('.beam');
    let raf = 0, last = 0, time = 0;
    const place = (t) => {
      time += Math.min(50, t - last) / 1000 * (hotRef.current >= 0 ? 0.25 : 1); last = t;
      SCOPE.forEach((s, i) => {
        const a = s.a + time * s.speed, x = 300 + Math.cos(a) * s.r, y = 260 + Math.sin(a) * s.r;
        bodies[i].setAttribute('transform', `translate(${x} ${y})`);
        if (i === hotRef.current) beam.setAttribute('d', `M300 260 Q ${300 + Math.cos(a - 0.7) * s.r * 0.75} ${260 + Math.sin(a - 0.7) * s.r * 0.75} ${x} ${y}`);
      });
      if (hotRef.current < 0) beam.setAttribute('d', '');
    };
    const loop = (t) => { place(t); raf = requestAnimationFrame(loop); };
    place(0);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !reduced()) raf = requestAnimationFrame((t) => { last = t; loop(t); }); });
    io.observe(svg.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const pick = (i) => { if (i !== hot) { setHot(i); if (i >= 0) play('tick'); } };

  return (
    <section id="gauge" className="wrap gauge" aria-labelledby="gauge-h">
      <Heading id="gauge-h" sound="fall" note="First product of IZZZ Systems. React web app and native iOS app, in TestFlight beta.">GAUGE MONEY</Heading>
      <div className="gauge-grid">
        <div className="gauge-copy">
          <p className="lede">An AI personal finance app. I wrote the requirements, user stories and acceptance criteria. AI coding agents built from them. I reviewed and tested each result before accepting it.</p>
          <p className="tag">Product scope</p>
          <ul className="scope" onPointerLeave={() => pick(-1)}>
            {SCOPE.map((s, i) => <li key={s.name}><button className={hot === i ? 'hot' : ''} onPointerEnter={() => pick(i)} onFocus={() => pick(i)} onBlur={() => pick(-1)} onClick={() => pick(i)}>{s.name}</button></li>)}
          </ul>
        </div>
        <div className="orbit">
          <svg ref={svg} viewBox="0 0 600 520" role="img" aria-label="Five parts of Gauge Money orbiting one core: bank linking, categorisation, cash-flow forecast, budgets and AI financial coach.">
            {SCOPE.map((s, i) => <circle key={s.name} cx="300" cy="260" r={s.r} className={`ring ${hot === i ? 'hot' : ''}`} />)}
            <path className="beam" />
            <circle cx="300" cy="260" r="46" fill="#FF2D00" />
            {SCOPE.map((s, i) => (
              <g key={s.name} className={`body ${hot === i ? 'hot' : ''}`} onPointerEnter={() => pick(i)} onPointerLeave={() => pick(-1)}>
                <circle r="22" fill="transparent" /><circle className="halo" r="14" /><circle className="dot" r="6" />
                <text y="-20" textAnchor="middle">{s.name}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>
      <dl className="figures">
        <div><dt>iOS beta releases planned, in short Agile iterations</dt><dd><Count to={35} suffix="+" /></dd></div>
        <div><dt>automated tests every release must pass before it ships</dt><dd><Count to={1300} suffix="+" /></dd></div>
        <div><dt>governance documents produced, working toward SOC 2 readiness</dt><dd><Count to={9} /></dd></div>
      </dl>
      <div className="cutover">
        <h3>Live database, moved.</h3>
        <ol><li>MongoDB Atlas</li><li>Cutover plan approved</li><li>Migrated data checked</li><li>PostgreSQL in Canada</li></ol>
        <p>I oversaw the migration of the production database, signed off after the check, and kept the old system available as a rollback path.</p>
      </div>
    </section>
  );
}
