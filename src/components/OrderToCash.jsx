import { useEffect, useRef, useState } from 'react';
import { O2C } from '../lib/data.js';
import { Assemble } from './Bits.jsx';
import { play } from '../lib/audio.js';
import { reduced } from '../hooks/useInView.js';

export default function OrderToCash() {
  const sec = useRef(null), cv = useRef(null);
  const [at, setAt] = useState(-1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let yard, raf = 0, dead = false, near = false, loading = false, p = 0, e = 0, stage = -1;
    const still = reduced();
    const tick = (t) => {
      raf = 0; if (dead || !near) return;
      const r = sec.current.getBoundingClientRect(), vh = window.innerHeight;
      const goal = Math.min(4, Math.max(0, (-r.top / (r.height - vh)) * 4));
      const enter = Math.min(1, Math.max(0, (vh - r.top) / vh));
      p = still ? Math.round(goal) : p + (goal - p) * 0.09;
      e = still ? 1 : e + (enter - e) * 0.08;
      if (Math.abs(goal - p) > 2) p = goal;
      const s = enter > 0.6 && r.bottom > vh * 0.4 ? Math.round(goal) : -1;
      if (s !== stage) { if (s >= 0) play(s === 3 ? 'stamp' : 'clunk'); stage = s; setAt(s); }
      yard?.render(p, e, t);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(async ([x]) => {
      near = x.isIntersecting;
      if (near && !raf) raf = requestAnimationFrame(tick);
      if (near && !loading) {
        loading = true;
        try {
          const { createYard } = await import('../lib/yard.js');
          if (!dead) yard = createYard(cv.current, { still });
        } catch { if (!dead) setFailed(true); }
      }
    }, { rootMargin: '60% 0px' });
    io.observe(sec.current);
    return () => { dead = true; io.disconnect(); cancelAnimationFrame(raf); yard?.dispose(); };
  }, []);

  return (
    <section id="sap" className={`o2c ${failed ? 'no3d' : ''}`} ref={sec} aria-labelledby="sap-h">
      <h2 id="sap-h" className="sr-only" tabIndex={-1}>Order to cash: my SAP SD practice</h2>
      <div className="o2c-stage" aria-hidden="true"><canvas ref={cv} />
        <ol className="o2c-rail">{O2C.map((s, i) => <li key={s.step} className={i === at ? 'now' : i < at ? 'done' : ''}>{s.step}</li>)}</ol>
      </div>
      <div className="o2c-steps">
        {O2C.map((s, i) => (
          <article key={s.step} className={at === i ? 'now' : ''}>
            <div>
              <p className="tag">{s.status}</p>
              <h3><Assemble go={at >= i}>{s.title}</Assemble></h3>
              <p>{s.body}</p>
              <ul className="tags">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
