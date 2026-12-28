import { useRef } from 'react';
import { YARD } from '../lib/data.js';
import { Heading } from './Bits.jsx';
import { useInView } from '../hooks/useInView.js';
import { play } from '../lib/audio.js';

export default function Yard() {
  const ref = useRef(null);
  const seen = useInView(ref);
  let n = 0;
  return (
    <section id="skills" className="wrap" aria-labelledby="skills-h">
      <Heading id="skills-h" note="Solid containers are skills I use. Hatched ones are still being loaded.">SKILLS YARD</Heading>
      <div className={`yard ${seen ? 'go' : ''}`} ref={ref}>
        {YARD.map((b) => (
          <div className="bay" key={b.bay}>
            <h3>{b.bay}</h3>
            <ul>
              {b.items.map((s) => <li key={s} style={{ '--i': n++ }} onPointerEnter={(e) => e.pointerType !== 'touch' && play('tick')}>{s}</li>)}
              {b.learning?.map((s) => <li key={s} className="learning" style={{ '--i': n++ }}><span>{s}</span><small>Learning</small></li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
