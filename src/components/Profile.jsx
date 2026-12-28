import { Heading, Mark } from './Bits.jsx';
import { RESUME, base } from '../lib/data.js';
import { play } from '../lib/audio.js';
import { reduced } from '../hooks/useInView.js';

export default function Profile() {
  const tilt = (e) => {
    if (e.pointerType === 'touch' || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
  };
  const flat = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
  return (
    <section id="about" className="wrap" aria-labelledby="about-h">
      <Heading id="about-h">PROFILE</Heading>
      <div className="profile">
        <div className="badge-wrap" onPointerMove={tilt} onPointerLeave={flat}>
          <div className="badge">
            <div className="badge-top"><Mark size={30} /><span>Halifax, NS</span></div>
            <img src={`${base}portrait.webp`} alt="Ismaeel Ibrahim" width="720" height="720" loading="lazy" />
            <p className="badge-name">Ismaeel Ibrahim</p>
            <p>Founder, IZZZ Systems</p>
            <p className="badge-bar">Open to relocation</p>
          </div>
        </div>
        <div className="profile-copy">
          <p className="lede">I want to be the consultant who understands both the business question and the system that answers it. So I practise in S/4HANA, advise in MBA teams, sell on a shop floor, and run a software company of my own.</p>
          <dl className="spec">
            <div><dt>MBA candidate</dt><dd>Saint Mary’s University, Sobey School of Business, Halifax<small>Coursework completed December 2026</small></dd></div>
            <div><dt>BBA</dt><dd>ICFAI Business School, Hyderabad<small>2022 – 2025</small></dd></div>
            <div><dt>Certification</dt><dd>SAP SD (Sales and Distribution), SAP Learning<small>In progress</small></dd></div>
            <div><dt>Languages</dt><dd>English, Hindi, Urdu, and basic Arabic</dd></div>
            <div><dt>Status</dt><dd>Canadian permanent resident</dd></div>
          </dl>
          <a className="bar solid signal" href={RESUME} target="_blank" rel="noopener noreferrer" onClick={() => play('select')}>Résumé (PDF)<svg width="10" height="11" viewBox="0 0 10 11" aria-hidden="true"><path d="M4 0h2v5h3L5 9 1 5h3zM0 10h10v1H0z" fill="currentColor" /></svg></a>
        </div>
      </div>
    </section>
  );
}
