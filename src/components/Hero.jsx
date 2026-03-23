import { ArrowRight, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useSound } from '../hooks/useSound.jsx';

// Floating particles — static config, no re-renders
const PARTICLES = [
    { top: '18%', left: '12%', size: 3, dur: 8, delay: 0 },
    { top: '65%', left: '8%', size: 2, dur: 11, delay: 2 },
    { top: '40%', left: '70%', size: 4, dur: 9, delay: 1 },
    { top: '80%', left: '55%', size: 2, dur: 13, delay: 3 },
    { top: '25%', left: '85%', size: 3, dur: 10, delay: 0.5 },
    { top: '55%', left: '30%', size: 2, dur: 12, delay: 4 },
];

const TICKER_ITEMS = [
    'MBA CANDIDATE', 'SUPPLY CHAIN & OPS', 'SAP ERP · SD MODULE',
    'FOUNDER · RABIH TRADES', 'DIGITAL MARKETING', 'OPEN TO WORK',
    'BUSINESS STRATEGY', 'SOBEY SCHOOL OF BUSINESS',
];

const Hero = () => {
    const { play } = useSound();

    useEffect(() => {
        // Subtle power-on jingle on first load
        const t = setTimeout(() => play('powerOn'), 600);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section
            id="hero"
            className="relative min-h-screen flex items-center pt-[72px] overflow-hidden"
            style={{ background: 'linear-gradient(160deg, #1e1c19 0%, #151412 55%, #0e0d0a 100%)' }}
        >
            {/* ── Background: concentric arcs (like a Braun dial face) ── */}
            <svg
                className="absolute right-0 top-0 h-full pointer-events-none"
                style={{ width: '55%', opacity: 0.06 }}
                viewBox="0 0 600 900"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                {/* Static concentric circles — don't rotate, keeps depth */}
                {[80, 160, 240, 320, 400, 480, 560].map(r => (
                    <circle key={r} cx="600" cy="450" r={r} stroke="#e8e4dc" strokeWidth="1" />
                ))}

                {/* Outer tick ring — rotates clockwise slowly */}
                <g style={{ transformOrigin: '600px 450px', animation: 'braunDialCW 270s linear infinite' }}>
                    {Array.from({ length: 48 }).map((_, i) => {
                        const angle = (i / 48) * 2 * Math.PI;
                        const r1 = 545; const r2 = i % 4 === 0 ? 515 : 532;
                        return (
                            <line
                                key={i}
                                x1={600 + r1 * Math.cos(angle)}
                                y1={450 + r1 * Math.sin(angle)}
                                x2={600 + r2 * Math.cos(angle)}
                                y2={450 + r2 * Math.sin(angle)}
                                stroke="#e8e4dc"
                                strokeWidth={i % 4 === 0 ? 1.5 : 0.75}
                            />
                        );
                    })}
                </g>

                {/* Inner tick ring — counter-rotates for depth */}
                <g style={{ transformOrigin: '600px 450px', animation: 'braunDialCCW 270s linear infinite' }}>
                    {Array.from({ length: 24 }).map((_, i) => {
                        const angle = (i / 24) * 2 * Math.PI;
                        const r1 = 395; const r2 = i % 6 === 0 ? 370 : 383;
                        return (
                            <line
                                key={i}
                                x1={600 + r1 * Math.cos(angle)}
                                y1={450 + r1 * Math.sin(angle)}
                                x2={600 + r2 * Math.cos(angle)}
                                y2={450 + r2 * Math.sin(angle)}
                                stroke="#e8e4dc"
                                strokeWidth={i % 6 === 0 ? 1.2 : 0.6}
                            />
                        );
                    })}
                </g>
            </svg>

            {/* ── Floating amber particles ── */}
            {PARTICLES.map((p, i) => (
                <span
                    key={i}
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        top: p.top,
                        left: p.left,
                        width: p.size,
                        height: p.size,
                        borderRadius: '50%',
                        background: i % 2 === 0 ? '#f5d000' : '#5a5450',
                        opacity: 0.25,
                        animation: `braunFloat ${p.dur}s ease-in-out ${p.delay}s infinite alternate`,
                        pointerEvents: 'none',
                    }}
                />
            ))}

            {/* Grille texture — bottom left corner */}
            <div
                className="absolute bottom-0 left-0 braun-grille opacity-20 pointer-events-none"
                style={{ width: '220px', height: '180px' }}
            />

            <div className="braun-container w-full py-24 lg:py-36 relative z-10">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-16 lg:gap-20">

                    {/* ── Left: Text ── */}
                    <motion.div
                        className="flex-1 max-w-2xl"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                    >
                        {/* Overline */}
                        <div className="flex items-center gap-3 mb-10">
                            <span className="braun-pulse-dot" />
                            <span className="braun-label">Available — MBA Candidate · Business Operations & Strategy</span>
                        </div>

                        {/* Display headline */}
                        <motion.h1
                            className="font-bold leading-none mb-2"
                            style={{ fontSize: 'clamp(4rem, 10vw, 7.5rem)', letterSpacing: '-0.05em', color: '#e8e4dc', overflow: 'hidden' }}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
                        >
                            Ismaeel
                        </motion.h1>
                        <motion.h1
                            className="font-extralight leading-none mb-12"
                            style={{ fontSize: 'clamp(4rem, 10vw, 7.5rem)', letterSpacing: '-0.05em', color: '#343130', overflow: 'hidden' }}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.22 }}
                        >
                            Ibrahim
                        </motion.h1>

                        <div className="braun-rule mb-8" />

                        {/* Ticker tape */}
                        <div
                            aria-hidden="true"
                            style={{
                                overflow: 'hidden',
                                marginBottom: '2rem',
                                maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
                                WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    gap: '0',
                                    animation: 'braunTicker 28s linear infinite',
                                    whiteSpace: 'nowrap',
                                    willChange: 'transform',
                                }}
                            >
                                {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                                    <span
                                        key={i}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            paddingRight: '32px',
                                            fontSize: '0.6rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.18em',
                                            fontFamily: "'IBM Plex Mono', monospace",
                                            color: i % 4 === 0 ? '#f5d000' : '#3a3632',
                                        }}
                                    >
                                        <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#3a3632', display: 'inline-block' }} />
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <p className="text-braun-muted text-[17px] leading-[1.75] mb-12 max-w-[420px] font-light">
                            Supply chain, operations, and strategy — applied where business meets execution. Driving growth through data-driven decisions and process optimization.
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <a href="#work" className="braun-btn braun-btn-yellow" onClick={() => play('click')}>
                                View Work <ArrowRight className="w-4 h-4" />
                            </a>
                            <a href="#contact" className="braun-btn" onClick={() => play('click')}>Contact</a>
                            <a
                                href={`${import.meta.env.BASE_URL}assets/Reckoning_With_Jemima.pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="braun-btn"
                                onClick={() => play('click')}
                            >
                                Résumé <Download className="w-4 h-4" />
                            </a>
                        </div>
                    </motion.div>

                    {/* ── Right: Portrait ── */}
                    <motion.div
                        className="relative flex-shrink-0 self-center lg:self-auto"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
                    >
                        {/* Outer raised frame */}
                        <div
                            style={{
                                padding: '14px',
                                background: 'linear-gradient(145deg, #2e2b27, #1a1815)',
                                borderRadius: '14px',
                                border: '1px solid #3a3632',
                                boxShadow: '8px 10px 28px rgba(0,0,0,0.75), -2px -2px 8px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.05)',
                            }}
                        >
                            {/* Inner inset ring */}
                            <div
                                style={{
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    background: '#0e0d0a',
                                    boxShadow: 'inset 3px 3px 8px rgba(0,0,0,0.7), inset -1px -1px 3px rgba(255,255,255,0.02)',
                                }}
                            >
                                {/* Yellow indicator strip */}
                                <div
                                    style={{
                                        height: '4px',
                                        background: 'linear-gradient(90deg, #f8da22 0%, #d4a800 60%, transparent 100%)',
                                        boxShadow: '0 0 12px rgba(245,208,0,0.5)',
                                    }}
                                />
                                <img
                                    src={`${import.meta.env.BASE_URL}profile.webp`}
                                    alt="Ismaeel Ibrahim"
                                    width="260"
                                    height="260"
                                    fetchpriority="high"
                                    className="block w-[200px] h-[200px] sm:w-[230px] sm:h-[230px] lg:w-[260px] lg:h-[260px] object-cover"
                                    style={{
                                        filter: 'grayscale(20%) contrast(1.08)',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Callout label — bottom right */}
                        <div
                            className="absolute -bottom-4 -right-2 sm:-right-4 braun-card flex items-center gap-2 px-3 py-2"
                            style={{ borderRadius: '7px' }}
                        >
                            <span className="braun-pulse-dot" style={{ width: '6px', height: '6px' }} />
                            <span className="braun-label" style={{ color: '#f5d000' }}>Open to Work</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
