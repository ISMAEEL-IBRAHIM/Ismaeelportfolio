import { useRef, useState } from 'react';
import { WORK } from '../lib/data.js';
import { Heading } from './Bits.jsx';
import { useInView } from '../hooks/useInView.js';
import { play } from '../lib/audio.js';
import { Tri } from './Gate.jsx';

const KINDS = ['All', 'Company', 'Job', 'Project'];
const PLURAL = { All: 'All', Company: 'Companies', Job: 'Jobs', Project: 'Projects' };

export default function Manifest({ navigate }) {
  const [kind, setKind] = useState('All');
  const [open, setOpen] = useState('');
  const list = useRef(null);
  const seen = useInView(list);
  const rows = WORK.filter((w) => kind === 'All' || w.kind === kind);
  return (
    <section id="work" className="wrap" aria-labelledby="work-h">
      <Heading id="work-h" note="Open a row for what I did and what came of it.">WORK MANIFEST</Heading>
      <div className="filters" role="group" aria-label="Filter work">
        {KINDS.map((k) => <button key={k} className="chip" aria-pressed={kind === k} onClick={() => { setKind(k); setOpen(''); play('select'); }}>{PLURAL[k]}</button>)}
      </div>
      <div className={`manifest ${seen ? 'go' : ''}`} ref={list}>
        <div className="mrow mhead" aria-hidden="true"><span>Name</span><span>Role</span><span>Place</span><span>Date</span><span>Status</span><span /></div>
        {rows.map((w, i) => {
          const is = open === w.name, pid = `m-${WORK.indexOf(w)}`;
          return (
            <div className={`mitem ${is ? 'open' : ''}`} key={w.name} style={{ '--i': i }}>
              <h3><button className="mrow" aria-expanded={is} aria-controls={pid}
                onPointerEnter={(e) => e.pointerType !== 'touch' && play('tick')} onClick={() => { setOpen(is ? '' : w.name); play(is ? 'tick' : 'clunk'); }}>
                <b>{w.name}</b><span>{w.role}</span><span>{w.place}</span><span>{w.date}</span><span>{w.status}</span><Tri />
              </button></h3>
              <div className="mbody" id={pid} inert={is ? undefined : ''}><div>
                <ul>{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
                {w.file && <a className="chip" href={w.file} target="_blank" rel="noopener noreferrer" onClick={() => play('select')}>Read the full case (PDF)</a>}
                {w.jump && <a className="chip" href={`#${w.jump}`} onClick={(e) => { e.preventDefault(); navigate(w.jump); }}>Go to Gauge Money</a>}
              </div></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
