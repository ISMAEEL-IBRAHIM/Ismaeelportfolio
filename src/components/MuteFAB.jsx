import { useSound } from '../hooks/useSound.jsx';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function MuteFAB({ onKonami }) {
    const { muted, toggleMute, play } = useSound();
    const [showHint, setShowHint] = useState(false);

    // After 30s of page load, show a subtle Konami hint tooltip once
    useEffect(() => {
        const t = setTimeout(() => setShowHint(true), 30000);
        return () => clearTimeout(t);
    }, []);

    const handleClick = () => {
        if (!muted) play('switch');
        toggleMute();
        setShowHint(false);
    };

    return (
        <div style={{ position: 'fixed', bottom: '28px', right: '28px', zIndex: 200 }}>
            <AnimatePresence>
                {showHint && (
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        style={{
                            position: 'absolute',
                            right: '52px',
                            bottom: '8px',
                            whiteSpace: 'nowrap',
                            background: 'linear-gradient(145deg, #2e2b27, #1a1815)',
                            border: '1px solid #3a3632',
                            borderRadius: '6px',
                            padding: '5px 10px',
                            fontSize: '11px',
                            fontFamily: 'IBM Plex Mono, monospace',
                            color: '#f5d000',
                            boxShadow: '2px 3px 8px rgba(0,0,0,0.5)',
                            cursor: 'pointer',
                        }}
                        onClick={() => {
                            setShowHint(false);
                            if (onKonami) onKonami();
                        }}
                        title="Click to activate!"
                    >
                        🎮 Try: ↑↑↓↓←→←→BA
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                onClick={handleClick}
                title={muted ? 'Unmute sounds' : 'Mute sounds'}
                aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.4 }}
                whileTap={{ scale: 0.92 }}
                style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: muted
                        ? 'linear-gradient(145deg, #2e2b27, #1a1815)'
                        : 'linear-gradient(145deg, #f8da22, #d4a800)',
                    border: muted ? '1px solid #3a3632' : '1px solid #a88600',
                    boxShadow: muted
                        ? '3px 4px 10px rgba(0,0,0,0.6), -1px -1px 3px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.05)'
                        : '3px 4px 10px rgba(0,0,0,0.5), 0 0 18px rgba(245,208,0,0.25), inset 0 1px 0 rgba(255,248,160,0.3)',
                    cursor: 'pointer',
                    transition: 'background 0.2s, box-shadow 0.2s, border-color 0.2s',
                    color: muted ? '#5a5650' : '#0e0c08',
                }}
            >
                {muted
                    ? <VolumeX style={{ width: '18px', height: '18px' }} />
                    : <Volume2 style={{ width: '18px', height: '18px' }} />
                }
            </motion.button>
        </div>
    );
}
