import { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MuteFAB from './components/MuteFAB';
import KonamiOverlay from './components/KonamiOverlay';
import { SoundProvider, useSound } from './hooks/useSound.jsx';
import { useKonami } from './hooks/useKonami';

const Projects = lazy(() => import('./components/Projects'));
const Skills = lazy(() => import('./components/Skills'));
const About = lazy(() => import('./components/About'));
const Contact = lazy(() => import('./components/Contact'));
const Terminal = lazy(() => import('./components/Terminal'));
const CaseStudyCarousel = lazy(() => import('./components/CaseStudyCarousel'));

/* Inner app — needs SoundContext */
function AppInner() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [konamiVisible, setKonamiVisible] = useState(false);
    const { play } = useSound();

    // Milestone tracking
    const milestonesHit = useState(() => new Set())[0];
    const milestoneTones = { 25: 660, 50: 880, 75: 1047, 100: 1319 };

    useEffect(() => {
        const handleScroll = () => {
            const totalScroll = document.documentElement.scrollTop;
            const windowHeight =
                document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const pct = totalScroll / windowHeight;
            setScrollProgress(pct);

            // Milestone dings at 25/50/75/100%
            const pctInt = Math.floor(pct * 100);
            for (const milestone of [25, 50, 75, 100]) {
                if (pctInt >= milestone && !milestonesHit.has(milestone)) {
                    milestonesHit.add(milestone);
                    play('milestone', { freq: milestoneTones[milestone] });
                }
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [play, milestonesHit]);

    const handleKonami = useCallback(() => {
        setKonamiVisible(true);
        play('konami');
    }, [play]);

    useKonami(handleKonami);

    return (
        <>
            <main id="hero-root" className="min-h-screen bg-braun-bg text-braun-ink selection:bg-braun-yellow/20">

                {/* Konami overlay */}
                <KonamiOverlay visible={konamiVisible} onClose={() => setKonamiVisible(false)} />

                {/* Mute FAB */}
                <MuteFAB onKonami={handleKonami} />

                {/* Scroll progress — Braun yellow line */}
                <div
                    className="fixed top-0 left-0 right-0 z-[100] origin-left"
                    style={{
                        height: '3px',
                        background: 'linear-gradient(90deg, #f7d820, #d4a800)',
                        transform: `scaleX(${scrollProgress})`,
                        boxShadow: '0 0 8px rgba(245,208,0,0.4)',
                    }}
                />

                <Navbar onKonami={handleKonami} />
                <Hero />

                <Suspense fallback={<div className="h-40 bg-braun-bg" />}>
                    <Skills />
                </Suspense>

                <Suspense fallback={<div className="h-96 bg-braun-bg" />}>
                    <Projects />
                </Suspense>

                <Suspense fallback={<div className="h-96 bg-braun-bg" />}>
                    <CaseStudyCarousel />
                </Suspense>

                <Suspense fallback={<div className="h-40 bg-braun-bg" />}>
                    <About />
                </Suspense>

                <Suspense fallback={<div className="h-20 bg-braun-bg" />}>
                    <Contact />
                </Suspense>

                <Suspense fallback={<div className="h-60 bg-braun-bg" />}>
                    <Terminal onKonami={handleKonami} />
                </Suspense>

                {/* Footer */}
                <footer className="border-t border-braun-border" style={{ background: 'linear-gradient(180deg, #1a1815, #151412)' }}>
                    <div className="braun-container py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="braun-tick" />
                            <span className="braun-label">© 2026 Ismaeel Ibrahim</span>
                        </div>
                        <div className="flex gap-8">
                            <a
                                href="https://github.com/ismaeelibrahim"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="braun-label hover:text-braun-yellow transition-colors"
                            >
                                GitHub
                            </a>
                            <a
                                href="https://www.linkedin.com/in/ismaeelibrahim"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="braun-label hover:text-braun-yellow transition-colors"
                            >
                                LinkedIn
                            </a>
                            <a
                                href="mailto:ismaeelibrahim.dps@gmail.com"
                                className="braun-label hover:text-braun-yellow transition-colors"
                            >
                                Email
                            </a>
                        </div>
                    </div>
                </footer>
            </main>
        </>
    );
}

function App() {
    return (
        <SoundProvider>
            <AppInner />
        </SoundProvider>
    );
}

export default App;
