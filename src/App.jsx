import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Gate from './components/Gate.jsx';
import Hero, { MenuBars } from './components/Hero.jsx';
import OrderToCash from './components/OrderToCash.jsx';
import Gauge from './components/Gauge.jsx';
import Manifest from './components/Manifest.jsx';
import Yard from './components/Yard.jsx';
import Profile from './components/Profile.jsx';
import Contact from './components/Contact.jsx';
import { Mark } from './components/Bits.jsx';
import { useSound } from './hooks/useSound.jsx';
import { useKonami } from './hooks/useKonami.js';
import { reduced } from './hooks/useInView.js';
import { SCREENS, RESUME, GITHUB, LINKEDIN, EMAIL } from './lib/data.js';

const Stack = lazy(() => import('./components/Stack.jsx'));

export default function App() {
  const { on, toggle, play } = useSound();
  const [inside, setInside] = useState(() => { try { return !!window.location.hash || sessionStorage.getItem('entered') === '1'; } catch { return false; } });
  const [screen, setScreen] = useState('');
  const [menu, setMenu] = useState(false);
  const [wipe, setWipe] = useState('');
  const [breach, setBreach] = useState('');
  const busy = useRef(false);
  const menuBtn = useRef(null);
  const cameFrom = useRef(null);

  useEffect(() => { document.documentElement.classList.toggle('locked', !inside || menu || !!breach); }, [inside, menu, breach]);
  useEffect(() => { // hash targets exist only after render
    const h = window.location.hash.slice(1); if (h) document.getElementById(h)?.scrollIntoView();
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setScreen(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const navigate = useCallback((id) => {
    if (busy.current) return;
    const jump = () => {
      document.documentElement.classList.remove('locked');
      const el = document.getElementById(id); el.scrollIntoView();
      window.history.replaceState(null, '', `#${id}`); setMenu(false);
      document.getElementById(`${id}-h`)?.focus({ preventScroll: true });
    };
    play('select');
    if (reduced()) { jump(); return; }
    busy.current = true; play('wipe'); setWipe('in');
    setTimeout(() => { jump(); setWipe('out'); }, 430);
    setTimeout(() => { setWipe(''); busy.current = false; }, 900);
  }, [play]);

  const startBreach = useCallback(() => {
    if (breach) return;
    cameFrom.current = document.activeElement; setBreach('alert'); play('alarm'); setTimeout(() => setBreach('game'), 2200);
  }, [breach, play]);
  useKonami(startBreach);

  useEffect(() => {
    if (!menu) return undefined;
    const k = (e) => { if (e.key === 'Escape') { setMenu(false); menuBtn.current?.focus(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [menu]);

  useEffect(() => { // Escape always leaves the game
    if (!breach && cameFrom.current) { cameFrom.current.focus?.({ preventScroll: true }); cameFrom.current = null; }
    if (breach !== 'game') return undefined;
    const k = (e) => { if (e.key === 'Escape') setBreach(''); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [breach]);

  const label = SCREENS.find((s) => s.id === screen)?.label;
  return (
    <>
      {!inside && <Gate onEnter={() => { try { sessionStorage.setItem('entered', '1'); } catch { /* private mode */ } setInside(true); }} />}
      <div inert={inside && !breach ? undefined : ''}>
        <a className="skip" href="#sap">Skip to content</a>
        <header className="top">
          <a className="top-brand" href="#hero" onClick={(e) => { e.preventDefault(); navigate('hero'); }}><Mark size={20} /><span>Ismaeel Ibrahim</span></a>
          <span className="top-screen" key={label} aria-hidden="true">{label}</span>
          <div className="top-actions">
            <button className="chip" onClick={() => { toggle(); play('select'); }} aria-pressed={on}><span className="vu" aria-hidden="true"><i /><i /><i /></span>Sound {on ? 'on' : 'off'}</button>
            <a className="chip hide-s" href={RESUME} target="_blank" rel="noopener noreferrer" onClick={() => play('select')}>Résumé</a>
            <button className="chip" ref={menuBtn} aria-expanded={menu} onClick={() => { setMenu(!menu); play('clunk'); }}>{menu ? 'Close' : 'Menu'}</button>
          </div>
        </header>
        {menu && <nav className="overlay" aria-label="All sections"><MenuBars go onPick={navigate} /></nav>}
        <main inert={menu ? '' : undefined}>
          <Hero go={inside} navigate={navigate} />
          <OrderToCash />
          <Gauge />
          <Manifest navigate={navigate} />
          <Yard />
          <Profile />
          <Contact />
        </main>
        <footer className="foot" inert={menu ? '' : undefined}>
          <span className="foot-brand"><Mark size={26} /><b className="wordmark">IZZZ SYSTEMS</b></span>
          <span>© 2026 Ismaeel Ibrahim</span>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${EMAIL}`}>Email</a>
          <button onClick={startBreach}>Do not press</button>
        </footer>
      </div>
      {wipe && <div className={`wipe ${wipe}`} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>}
      {breach === 'alert' && <div className="breach" role="alert"><p><span className="sr-only">System breach</span><span aria-hidden="true">{'SYS BREACH  ▲  '.repeat(14)}</span></p></div>}
      {breach === 'game' && <Suspense fallback={null}><Stack onClose={() => setBreach('')} /></Suspense>}
      <div className="raster" aria-hidden="true" />
    </>
  );
}
