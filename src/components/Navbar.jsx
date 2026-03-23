import { Menu, X, Linkedin } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useSound } from '../hooks/useSound.jsx';
import { AnimatePresence, motion } from 'framer-motion';

const Navbar = ({ onKonami }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [showKonamiHint, setShowKonamiHint] = useState(false);
    const { play } = useSound();
    const logoClickCount = useRef(0);
    const logoClickTimer = useRef(null);
    const navHoverTs = useRef({});

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    const links = [
        { name: 'About', href: '#about' },
        { name: 'Skills', href: '#skills' },
        { name: 'Work', href: '#work' },
        { name: 'Case Study', href: '#case-study-carousel' },
        { name: 'Contact', href: '#contact' },
    ];

    const handleToggle = () => {
        play('switch');
        setIsOpen(prev => !prev);
    };

    const handleNavClick = () => {
        play('click');
        setIsOpen(false);
    };

    // Secret: click the logo 5× rapidly to trigger Konami
    const handleLogoClick = (e) => {
        e.preventDefault();
        play('click');
        logoClickCount.current += 1;
        clearTimeout(logoClickTimer.current);

        if (logoClickCount.current >= 5) {
            logoClickCount.current = 0;
            play('konami');
            if (onKonami) onKonami();
        } else {
            // Show hint after 2nd click
            if (logoClickCount.current >= 2) {
                setShowKonamiHint(true);
                setTimeout(() => setShowKonamiHint(false), 1800);
            }
            logoClickTimer.current = setTimeout(() => {
                logoClickCount.current = 0;
            }, 1200);
        }
    };

    return (
        <nav
            className="fixed top-0 left-0 w-full z-50 animate-slide-down"
            style={{
                background: scrolled
                    ? 'linear-gradient(180deg, #1a1815, #151412)'
                    : 'transparent',
                borderBottom: scrolled ? '1px solid #3a3632' : '1px solid transparent',
                boxShadow: scrolled
                    ? '0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)'
                    : 'none',
                backdropFilter: scrolled ? 'blur(12px)' : 'none',
                transition: 'all 0.3s ease',
            }}
        >
            <div className="braun-container h-[72px] flex items-center justify-between">
                {/* Wordmark — click 5x for Konami */}
                <div className="relative">
                    <a
                        href="#"
                        className="text-braun-ink font-bold text-[15px] tracking-[-0.01em] uppercase hover:text-braun-yellow transition-colors select-none"
                        onClick={handleLogoClick}
                        title="Ismaeel."
                    >
                        Ismaeel<span style={{ color: '#f5d000' }}>.</span>
                    </a>
                    <AnimatePresence>
                        {showKonamiHint && (
                            <motion.span
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: -26 }}
                                exit={{ opacity: 0 }}
                                className="absolute left-0 top-0 text-[10px] font-mono whitespace-nowrap pointer-events-none"
                                style={{ color: '#f5d000', letterSpacing: '0.05em' }}
                            >
                                {`${logoClickCount.current}/5`} 🎮
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>

                {/* Desktop nav */}
                <div className="hidden lg:flex items-center gap-10">
                    {links.map(link => (
                        <a
                            key={link.name}
                            href={link.href}
                            className="braun-label hover:text-braun-yellow transition-colors"
                            onClick={() => play('click')}
                            onMouseEnter={() => {
                                const now = Date.now();
                                if (!navHoverTs.current[link.name] || now - navHoverTs.current[link.name] > 400) {
                                    navHoverTs.current[link.name] = now;
                                    play('switch');
                                }
                            }}
                        >
                            {link.name}
                        </a>
                    ))}
                    <a
                        href="https://www.linkedin.com/in/ismaeelibrahim"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-braun-muted hover:text-braun-yellow transition-colors"
                        aria-label="LinkedIn"
                        onClick={() => play('click')}
                    >
                        <Linkedin className="w-4 h-4" />
                    </a>
                </div>

                {/* Mobile toggle */}
                <button
                    onClick={handleToggle}
                    className="lg:hidden text-braun-ink p-1.5 transition-colors hover:text-braun-yellow"
                    aria-label={isOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                >
                    {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile menu — framer-motion slide-in */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id="mobile-menu"
                        key="mobile-menu"
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="lg:hidden fixed inset-0 top-[72px] z-40"
                        style={{
                            background: 'linear-gradient(160deg, #1e1c19, #151412)',
                            borderTop: '1px solid #3a3632',
                        }}
                    >
                        <div className="braun-container py-12 flex flex-col gap-8">
                            {links.map((link, i) => (
                                <motion.a
                                    key={link.name}
                                    href={link.href}
                                    initial={{ opacity: 0, x: -16 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05, duration: 0.2 }}
                                    className="flex items-center gap-4 group"
                                    onClick={handleNavClick}
                                >
                                    <span className="braun-tick group-hover:w-10 transition-all duration-200" />
                                    <span
                                        className="text-[2rem] font-bold text-braun-ink tracking-tight group-hover:text-braun-yellow transition-colors"
                                    >
                                        {link.name}
                                    </span>
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
