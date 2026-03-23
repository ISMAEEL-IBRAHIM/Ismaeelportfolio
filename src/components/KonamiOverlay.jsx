import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function KonamiOverlay({ visible, onClose }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!visible) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Confetti particles
        const particles = Array.from({ length: 120 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 4 + 2,
            color: ['#f5d000', '#e8e4dc', '#d4a800', '#fff8a0', '#ffffff'][Math.floor(Math.random() * 5)],
            size: Math.random() * 8 + 4,
            rotation: Math.random() * 360,
            rotSpeed: (Math.random() - 0.5) * 8,
        }));

        let raf;
        const loop = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotSpeed;
                if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = 0.85;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            }
            raf = requestAnimationFrame(loop);
        };
        loop();

        const timer = setTimeout(onClose, 4000);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(timer);
        };
    }, [visible, onClose]);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    onClick={onClose}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 10000,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(10,9,7,0.92)',
                        backdropFilter: 'blur(12px)',
                        cursor: 'pointer',
                    }}
                >
                    <canvas
                        ref={canvasRef}
                        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                        aria-hidden="true"
                    />
                    <motion.div
                        initial={{ scale: 0.6, y: 40, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                        style={{
                            position: 'relative',
                            textAlign: 'center',
                            padding: '40px 56px',
                            background: 'linear-gradient(150deg, #2c2926, #1a1815)',
                            border: '1px solid #3a3632',
                            borderRadius: '16px',
                            boxShadow: '0 0 60px rgba(245,208,0,0.25), 8px 12px 32px rgba(0,0,0,0.8)',
                        }}
                    >
                        {/* Yellow top bar */}
                        <div style={{
                            position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
                            background: 'linear-gradient(90deg, #f8da22, #d4a800)',
                            borderRadius: '16px 16px 0 0',
                            boxShadow: '0 0 20px rgba(245,208,0,0.6)',
                        }} />

                        <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>🕹️</div>

                        <p style={{
                            fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em',
                            textTransform: 'uppercase', color: '#f5d000', marginBottom: '16px',
                            fontFamily: 'IBM Plex Mono, monospace',
                        }}>
                            Cheat Code Activated
                        </p>

                        <h2 style={{
                            fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 800,
                            letterSpacing: '-0.04em', color: '#e8e4dc',
                            lineHeight: 1.1, marginBottom: '16px',
                        }}>
                            You found the<br />
                            <span style={{ color: '#f5d000' }}>Easter Egg!</span>
                        </h2>

                        <p style={{
                            fontSize: '0.875rem', color: '#8a8480', fontWeight: 300,
                            lineHeight: 1.7, marginBottom: '20px',
                        }}>
                            ↑↑↓↓←→←→BA — classic.<br />
                            Ismaeel approves of your gaming skills.
                        </p>

                        <div style={{
                            display: 'inline-block',
                            padding: '4px 14px',
                            border: '1px solid #3a3632',
                            borderRadius: '6px',
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: '#5a5650',
                            fontFamily: 'IBM Plex Mono, monospace',
                        }}>
                            Click anywhere to dismiss
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
