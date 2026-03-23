import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MessageSquare, Linkedin, ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSound } from '../hooks/useSound.jsx';

const Contact = () => {
    const { play } = useSound();
    const [submitted, setSubmitted] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState(null);
    const lastTypeTime = useRef(0);

    const handleType = useCallback(() => {
        const now = Date.now();
        if (now - lastTypeTime.current > 80) {
            lastTypeTime.current = now;
            play('type');
        }
    }, [play]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        setError(null);
        const data = new FormData(e.target);
        try {
            const res = await fetch('https://formspree.io/f/xyyebkjn', {
                method: 'POST',
                body: data,
                headers: { Accept: 'application/json' },
            });
            if (res.ok) {
                play('success');
                setSubmitted(true);
                setTimeout(() => setSubmitted(false), 5000);
            } else {
                const json = await res.json();
                setError(json?.errors?.[0]?.message || 'Something went wrong. Please try again.');
                play('error');
            }
        } catch {
            setError('Network error — please check your connection.');
            play('error');
        } finally {
            setSending(false);
        }
    };

    return (
        <section
            id="contact"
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
                    <span className="braun-label">Contact</span>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20">

                    {/* Left */}
                    <motion.div
                        className="lg:col-span-5"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2
                            className="text-braun-ink font-bold mb-4"
                            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em' }}
                        >
                            Get in Touch
                        </h2>
                        <p
                            className="font-extralight mb-8"
                            style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', letterSpacing: '-0.02em', color: '#343130' }}
                        >
                            Let's build something great.
                        </p>

                        <div className="braun-rule mb-8" />

                        <p className="text-braun-muted text-[15px] leading-[1.8] mb-10 font-light">
                            Always open to interesting projects and conversations about strategy, design, or technology.
                        </p>

                        <div className="space-y-3">
                            <a
                                href="mailto:ismaeelibrahim.dps@gmail.com"
                                className="braun-btn flex items-center gap-3 group min-w-0"
                                onClick={() => play('click')}
                            >
                                <Mail className="w-4 h-4 flex-shrink-0" style={{ color: '#f5d000' }} />
                                <span className="flex-1 text-left truncate">ismaeelibrahim.dps@gmail.com</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" style={{ color: '#f5d000' }} />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/ismaeelibrahim"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="braun-btn flex items-center gap-3 group min-w-0"
                                onClick={() => play('click')}
                            >
                                <Linkedin className="w-4 h-4 flex-shrink-0" style={{ color: '#f5d000' }} />
                                <span className="flex-1 text-left truncate">linkedin.com/in/ismaeelibrahim</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" style={{ color: '#f5d000' }} />
                            </a>
                        </div>
                    </motion.div>

                    {/* Right — form card */}
                    <motion.div
                        className="lg:col-span-7"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.12 }}
                    >
                        <div className="braun-card overflow-hidden">
                            {/* Card header */}
                            <div
                                className="px-5 py-3 flex items-center justify-between"
                                style={{ borderBottom: '1px solid #3a3632', background: 'linear-gradient(180deg, #2e2b28, #262320)' }}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="braun-grille" style={{ width: '22px', height: '13px', borderRadius: '2px', flexShrink: 0 }} />
                                    <span className="braun-label">Send a Message</span>
                                </div>
                                <div className="flex gap-2">
                                    <span className="w-2 h-2 rounded-full" style={{ background: '#3a3632' }} />
                                    <span className="w-2 h-2 rounded-full" style={{ background: '#3a3632' }} />
                                    <span className="braun-pulse-dot" style={{ width: '8px', height: '8px' }} />
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                {submitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="p-10 flex flex-col items-center justify-center gap-4 text-center"
                                        style={{ minHeight: '280px' }}
                                    >
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                                        >
                                            <CheckCircle2
                                                style={{ width: '48px', height: '48px', color: '#f5d000' }}
                                            />
                                        </motion.div>
                                        <h3 className="font-bold text-braun-ink" style={{ fontSize: '1.2rem' }}>
                                            Message Sent!
                                        </h3>
                                        <p className="text-braun-muted text-sm font-light">
                                            Thanks for reaching out. I'll get back to you shortly.
                                        </p>
                                    </motion.div>
                                ) : (
                                    <motion.form
                                        key="form"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="p-6 space-y-5"
                                        onSubmit={handleSubmit}
                                    >
                                        <div>
                                            <label htmlFor="contact-email" className="braun-label block mb-2">Email Address</label>
                                            <input
                                                type="email"
                                                id="contact-email"
                                                name="email"
                                                placeholder="name@company.com"
                                                className="braun-input"
                                                onKeyDown={handleType}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="contact-subject" className="braun-label block mb-2">Subject</label>
                                            <input
                                                type="text"
                                                id="contact-subject"
                                                name="subject"
                                                placeholder="Project enquiry, collaboration…"
                                                className="braun-input"
                                                onKeyDown={handleType}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="contact-message" className="braun-label block mb-2">Message</label>
                                            <textarea
                                                id="contact-message"
                                                name="message"
                                                rows="5"
                                                placeholder="Tell me about your project…"
                                                className="braun-input"
                                                onKeyDown={handleType}
                                                required
                                            />
                                        </div>
                                        {error && (
                                            <p className="text-[12px] font-light" style={{ color: '#c05050', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <AlertCircle style={{ width: '13px', height: '13px', flexShrink: 0 }} />
                                                {error}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={sending}
                                            className="braun-btn braun-btn-yellow w-full justify-center"
                                            style={{ opacity: sending ? 0.65 : 1 }}
                                        >
                                            <MessageSquare className="w-4 h-4" />
                                            {sending ? 'Sending…' : 'Send Message'}
                                        </button>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
