import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useSound } from '../hooks/useSound.jsx';

const About = () => {
    const specRef = useRef(null);
    const specInView = useInView(specRef, { once: true, margin: '-100px 0px' });
    const { play } = useSound();

    const specs = [
        { label: 'Name', value: 'Ismaeel Ibrahim' },
        { label: 'Role', value: 'MBA Candidate' },
        { label: 'Focus', value: 'Operations, Supply Chain, ERP' },
        { label: 'Status', value: 'Available for hire', accent: true },
    ];

    return (
        <section
            id="about"
            className="braun-section border-t border-braun-border"
            style={{ background: 'linear-gradient(170deg, #1e1c19 0%, #151412 100%)' }}
        >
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
                    <span className="braun-label">About</span>
                    <span className="braun-label ml-auto braun-num">02</span>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

                    {/* Photo */}
                    <motion.div
                        className="lg:col-span-5"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                    >
                        <div
                            style={{
                                padding: '10px',
                                display: 'inline-block',
                                background: 'linear-gradient(145deg, #2e2b27, #1a1815)',
                                borderRadius: '10px',
                                border: '1px solid #3a3632',
                                boxShadow: '6px 8px 20px rgba(0,0,0,0.7), -2px -2px 6px rgba(255,255,255,0.04)',
                                maxWidth: '100%',
                            }}
                        >
                            {/* Yellow indicator */}
                            <div style={{ height: '3px', background: 'linear-gradient(90deg, #f8da22, #d4a800 60%, transparent)', boxShadow: '0 0 10px rgba(245,208,0,0.4)', borderRadius: '2px 2px 0 0', marginBottom: '8px' }} />
                            {/* Passport-style crop: portrait ratio, face centred */}
                            <div className="w-full sm:w-[300px] overflow-hidden rounded-[5px] relative" style={{ aspectRatio: '4/5', maxHeight: '400px' }}>
                                <img
                                    src={`${import.meta.env.BASE_URL}profile.webp`}
                                    alt="Ismaeel Ibrahim"
                                    width="320"
                                    height="480"
                                    loading="lazy"
                                    decoding="async"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        objectPosition: 'center 8%',
                                        filter: 'grayscale(15%) contrast(1.06)',
                                        display: 'block',
                                    }}
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Content */}
                    <motion.div
                        className="lg:col-span-7 flex flex-col justify-center"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, delay: 0.1 }}
                    >
                        <h2
                            className="text-braun-ink font-bold mb-3"
                            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em' }}
                        >
                            Business Operations
                        </h2>
                        <p
                            className="font-extralight mb-10"
                            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em', color: '#343130', lineHeight: 1.05 }}
                        >
                            & Supply Chain Strategy
                        </p>

                        <div className="braun-rule mb-8" />

                        <p className="text-braun-muted text-[16px] leading-[1.8] mb-10 font-light max-w-xl">
                            MBA Candidate at Sobey School of Business with 3 years of hands-on experience in sales operations, supplier management, and demand planning from founding Rabih Trades. Pursuing SAP SD certification to support a career in business process optimization and ERP implementation.
                        </p>

                        {/* Spec table in raised card */}
                        <div className="braun-card overflow-hidden" ref={specRef}>
                            <div
                                className="px-5 py-3 flex items-center gap-3"
                                style={{ borderBottom: '1px solid #3a3632', background: 'linear-gradient(180deg, #2e2b28, #262320)' }}
                            >
                                <div className="braun-grille" style={{ width: '22px', height: '13px', borderRadius: '2px', flexShrink: 0 }} />
                                <span className="braun-label">Specifications</span>
                                <span className="braun-num ml-auto">03</span>
                            </div>
                            {specs.map(({ label, value, accent }, i, arr) => (
                                <motion.div
                                    key={label}
                                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 px-5 py-4 cursor-pointer group"
                                    style={{ borderBottom: i < arr.length - 1 ? '1px solid #25221e' : 'none' }}
                                    initial={{ opacity: 0, x: -12 }}
                                    animate={specInView ? { opacity: 1, x: 0 } : {}}
                                    transition={{ duration: 0.4, delay: i * 0.07, ease: 'easeOut' }}
                                    onClick={() => play('click')}
                                >
                                    <span className="braun-label w-20 flex-shrink-0 group-hover:text-braun-yellow transition-colors">{label}</span>
                                    <span
                                        className="text-[14px] font-medium flex items-center gap-2"
                                        style={{ color: accent ? '#f5d000' : '#d4d0c8' }}
                                    >
                                        {accent && <span className="braun-pulse-dot" style={{ width: '6px', height: '6px' }} />}
                                        {value}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default About;
