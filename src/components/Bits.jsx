import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView, reduced } from '../hooks/useInView.js';
import { play } from '../lib/audio.js';

export function Mark({ size = 24, flat = false, className = '' }) {
  const c = flat ? ['currentColor', 'currentColor', 'currentColor'] : ['#FF2D00', '#C31E00', '#7F1200'];
  return (
    <svg className={className} width={size} height={size * (92 / 90)} viewBox="0 0 90 92" aria-hidden="true">
      <path fill={c[0]} d="M0 0h90v26H0z" /><path fill={c[1]} d="M26 33h64v26H26z" /><path fill={c[2]} d="M0 66h90v18l-8 8H0z" />
    </svg>
  );
}

/* Letters switch on out of order. Layout never moves. */
export function Assemble({ children, go, delay = 0 }) {
  const text = String(children);
  const order = useMemo(() => {
    const n = [...text].map((_, i) => i);
    for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; }
    return n;
  }, [text]);
  let k = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={`assemble ${go ? 'go' : ''}`}>
        {text.split(' ').map((w, wi) => (
          <span key={wi}>{wi > 0 && ' '}<span className="word">{[...w].map((ch, i) => (
            <i key={i} style={{ transitionDelay: `${delay + (order[k++] * 420) / text.length}ms` }}>{ch}</i>
          ))}</span></span>
        ))}
      </span>
    </>
  );
}

export function Heading({ children, note, id }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  useEffect(() => { if (seen) play('load'); }, [seen]);
  return (
    <header className="heading" ref={ref}>
      <h2 id={id} tabIndex={-1}><Assemble go={seen}>{children}</Assemble></h2>
      {note && <p>{note}</p>}
    </header>
  );
}

export function Count({ to, suffix = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const [n, setN] = useState(to);
  useEffect(() => {
    if (reduced()) return undefined;
    if (!seen) { setN(0); return undefined; }
    let raf; const t0 = performance.now();
    const run = (t) => { const p = Math.min(1, (t - t0) / 1100); setN(Math.round(to * (1 - (1 - p) ** 4))); if (p < 1) raf = requestAnimationFrame(run); };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return <span ref={ref}><span className="sr-only">{to.toLocaleString('en-CA')}{suffix}</span><span aria-hidden="true">{n.toLocaleString('en-CA')}{suffix}</span></span>;
}
