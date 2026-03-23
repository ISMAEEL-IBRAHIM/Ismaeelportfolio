import { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion, useInView } from 'framer-motion';
import { useSound } from '../hooks/useSound.jsx';

// Counts from 0 to `target` once the trigger ref enters view
const useCountUp = (target, duration = 1400) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const started = useRef(false);

    useEffect(() => {
        if (!inView || started.current) return;
        started.current = true;
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(Math.round(eased * target));
            if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [inView, target, duration]);

    return { ref, count };
};

/* ─── Learning Badge ─── */
const LearningBadge = ({ size = 'normal' }) => {
    const isSmall = size === 'small';
    return (
        <span
            className="inline-flex items-center gap-1.5"
            style={{
                padding: isSmall ? '2px 7px' : '3px 10px',
                fontSize: isSmall ? '0.5rem' : '0.5625rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#34d399',
                background: 'rgba(52, 211, 153, 0.1)',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
            }}
        >
            <span
                style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#34d399',
                    boxShadow: '0 0 6px rgba(52, 211, 153, 0.6)',
                    animation: 'learningPulse 2s ease-in-out infinite',
                    display: 'inline-block',
                    flexShrink: 0,
                }}
            />
            Learning
        </span>
    );
};

LearningBadge.propTypes = { size: PropTypes.string };

const GaugeBar = ({ name, level, delay = 0, learning = false }) => {
    const [width, setWidth] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-50px' });
    const { play } = useSound();

    useEffect(() => {
        if (inView) {
            const t = setTimeout(() => setWidth(level), delay);
            return () => clearTimeout(t);
        }
    }, [inView, level, delay]);

    return (
        <div
            ref={ref}
            className="py-[14px] cursor-pointer group"
            style={{ borderBottom: '1px solid #25221e' }}
            onClick={() => play('click')}
            title={`${name}: ${level}/100${learning ? ' (learning)' : ''}`}
        >
            <div className="flex justify-between items-center mb-3">
                <span className="flex items-center gap-2">
                    <span
                        className="text-[13px] font-medium transition-colors group-hover:text-braun-yellow"
                        style={{ color: '#d4d0c8' }}
                    >
                        {name}
                    </span>
                    {learning && <LearningBadge size="small" />}
                </span>
                <span className="braun-num">{level}</span>
            </div>
            {/* Tick scale above track */}
            <div className="flex justify-between mb-1 px-px">
                {[0, 25, 50, 75, 100].map(v => (
                    <span key={v} className="braun-label" style={{ fontSize: '0.5rem', color: '#3a3632' }}>{v}</span>
                ))}
            </div>
            <div className="braun-gauge-track">
                <div className="braun-gauge-fill" style={{ width: `${width}%` }} />
            </div>
        </div>
    );
};

GaugeBar.propTypes = {
    name: PropTypes.string.isRequired,
    level: PropTypes.number.isRequired,
    delay: PropTypes.number,
    learning: PropTypes.bool,
};

// StatDial is its own component so each can call useCountUp independently
const StatDial = ({ rawNum, suffix, label, play }) => {
    const { ref, count } = useCountUp(rawNum);
    return (
        <motion.div
            ref={ref}
            className="flex flex-col items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.12, rotate: 2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            onClick={() => play('click')}
        >
            <div className="braun-dial" style={{ boxShadow: '5px 5px 12px rgba(0,0,0,0.65), -2px -2px 5px rgba(255,255,255,0.04), 0 0 12px rgba(245,208,0,0.05)' }}>
                <p
                    className="font-bold leading-none"
                    style={{ fontSize: '1.15rem', letterSpacing: '-0.04em', color: '#f5d000' }}
                >
                    {count}{suffix}
                </p>
            </div>
            <p className="braun-label text-center">{label}</p>
        </motion.div>
    );
};

StatDial.propTypes = {
    rawNum: PropTypes.number.isRequired,
    suffix: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    play: PropTypes.func.isRequired,
};

const MODULE_NUMBERS = ['01', '02', '03'];

const Skills = () => {
    const { play } = useSound();

    const groups = [
        {
            title: 'Business & Ops',
            skills: [
                { name: 'Supply Chain Management', level: 90 },
                { name: 'Sales Management', level: 85 },
                { name: 'Operations Management', level: 88 },
                { name: 'Project Management', level: 82 },
            ],
        },
        {
            title: 'Enterprise Systems',
            skills: [
                { name: 'SAP ERP – SD / MM', level: 20, learning: true },
                { name: 'Excel / Pivot Tables', level: 60 },
                { name: 'ERP Implementation', level: 20 },
                { name: 'Data Tracking', level: 45 },
            ],
        },
        {
            title: 'Digital Marketing',
            skills: [
                { name: 'Google Ads / Meta Ads', level: 85 },
                { name: 'SEO / Analytics', level: 80 },
                { name: 'Social Media Marketing', level: 78 },
                { name: 'Wix / Shopify', level: 88 },
            ],
        },
    ];

    const stats = [
        { n: '3+', label: 'Years Exp.' },
        { n: '200+', label: 'Clients' },
        { n: '40', label: '% Rev. Growth' },
        { n: '15+', label: 'Suppliers' },
    ];

    return (
        <section id="skills" className="braun-section border-t border-braun-border bg-braun-surface">
            <div className="braun-container">

                {/* Section header */}
                <motion.div
                    className="flex items-center gap-3 mb-16"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                >
                    <span className="braun-tick" />
                    <span className="braun-label">Skills</span>
                </motion.div>

                <motion.h2
                    className="text-braun-ink font-bold mb-12"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em' }}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                >
                    Capabilities
                </motion.h2>

                {/* Three raised module panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 mb-8">
                    {groups.map((group, gi) => (
                        <motion.div
                            key={group.title}
                            className="braun-card overflow-hidden"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: gi * 0.1 }}
                        >
                            {/* Card header strip */}
                            <div
                                className="px-5 py-3 flex items-center justify-between"
                                style={{
                                    borderBottom: '1px solid #3a3632',
                                    background: 'linear-gradient(180deg, #2e2b28, #262320)',
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="braun-grille" style={{ width: '22px', height: '13px', borderRadius: '2px', flexShrink: 0 }} />
                                    <span className="braun-label">{group.title}</span>

                                </div>
                                <span className="braun-num">{MODULE_NUMBERS[gi]}</span>
                            </div>
                            <div className="px-5 pb-2">
                                {group.skills.map((skill, si) => (
                                    <GaugeBar
                                        key={skill.name}
                                        {...skill}

                                        delay={300 + si * 80}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Circular dial stats — interactive */}
                <motion.div
                    className="braun-inset p-6 sm:p-8 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-around items-center gap-6 sm:gap-8"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    {stats.map(({ n, label }) => {
                        const rawNum = parseInt(String(n).replace(/\D/g, ''), 10);
                        const suffix = String(n).replace(/[0-9]/g, '');
                        // Each dial gets its own countUp — hooks must be at component level
                        // so we use a separate sub-component
                        return <StatDial key={label} rawNum={rawNum} suffix={suffix} label={label} play={play} />;
                    })}
                </motion.div>

            </div>
        </section>
    );
};

export default Skills;
