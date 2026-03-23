import { useState, useRef, useEffect, useCallback } from 'react';
import SpaceShooter from './SpaceShooter';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../hooks/useSound.jsx';

const JOKES = [
    "Why do programmers prefer dark mode? Light attracts bugs.",
    "Why did the MBA student break up with recursion? Too many unresolved issues.",
    "What's a consultant's favourite TV show? Game of Frameworks.",
    "Why do Java developers wear glasses? Because they don't C#.",
    "A QA engineer walks into a bar. Orders 0 beers. Orders -1 beers. Orders 99999 beers. Orders a lizard.",
    "I told my boss I needed a raise. He said 'Agile teams self-organise.' So I organised a raise.",
    "The best thing about a Boolean is that even if you are wrong, you are only off by a bit.",
];

const QUOTES = [
    '"Design is not just what it looks like and feels like. Design is how it works." — Steve Jobs',
    '"The best way to predict the future is to invent it." — Alan Kay',
    '"Simplicity is the ultimate sophistication." — Leonardo da Vinci',
    '"Move fast, but don\'t break things that matter." — Unknown',
    '"Culture eats strategy for breakfast." — Peter Drucker',
    '"A year from now you will wish you had started today." — Karen Lamb',
];

const ASCII_BRAUN = `
  ┌──────────────────────────────┐
  │  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄  │
  │  █  BRAUN T1000  ██  ◉  ██  │
  │  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │
  │  ░░░░░░░░░░░░░░░░░░░░░░░░  │
  │  ░  ·  ·  ·  ·  ·  ·  ·  ░  │
  │  ░  ·  ·  ·  ·  ·  ·  ·  ░  │
  │  ░░░░░░░░░░░░░░░░░░░░░░░░  │
  │          [ ◈ ] [ ◈ ]        │
  └──────────────────────────────┘
        Ismaeel Ibrahim · 2026
`;

const ASCII_COFFEE = `
       ( (
        ) )
     ._______.
     |       |]
     |  ☕   |
     |_______|
  ~~ morning fuel ~~
`;

const HELP_SECRET_HINT = `
  ╔══════════════════════════════╗
  ║   🔒  CLASSIFIED COMMANDS   ║
  ╠══════════════════════════════╣
  ║  sudo      — elevate (lol)  ║
  ║  coffee    — fuel up        ║
  ║  bored     — launch game    ║
  ║  konami    — 👾 easter egg  ║
  ╚══════════════════════════════╝`;

const Terminal = ({ onKonami }) => {
    const [history, setHistory] = useState([
        { type: 'system', content: 'Welcome to the portfolio terminal.' },
        { type: 'system', content: 'Type "help" for available commands.' },
    ]);
    const [input, setInput] = useState('');
    const [showGame, setShowGame] = useState(false);
    const [matrixActive, setMatrixActive] = useState(false);
    const bottomRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const matrixCanvasRef = useRef(null);
    const { play } = useSound();

    // Scroll inside the terminal box — NOT the page
    useEffect(() => {
        const el = scrollContainerRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [history]);

    // Matrix rain effect inside terminal
    useEffect(() => {
        if (!matrixActive) return;
        const canvas = matrixCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width = canvas.offsetWidth;
        const H = canvas.height = canvas.offsetHeight;
        const cols = Math.floor(W / 14);
        const drops = Array(cols).fill(1);
        const chars = 'イウエオアBRAUNイsmaeel0110MATRIX↑↓←→';

        const draw = () => {
            ctx.fillStyle = 'rgba(10,9,7,0.12)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f5d000';
            ctx.font = '12px IBM Plex Mono, monospace';
            for (let i = 0; i < drops.length; i++) {
                const ch = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(ch, i * 14, drops[i] * 14);
                if (drops[i] * 14 > H && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            }
        };

        const raf = setInterval(draw, 45);
        const stop = setTimeout(() => {
            clearInterval(raf);
            setMatrixActive(false);
        }, 5000);

        return () => { clearInterval(raf); clearTimeout(stop); };
    }, [matrixActive]);

    const addHistory = useCallback((entries) => {
        setHistory(prev => [...prev, ...entries]);
    }, []);

    const handleCommand = useCallback((cmd) => {
        const command = cmd.trim().toLowerCase();
        let response = '';
        let type = 'response';

        if (showGame) {
            if (command === 'exitgame') {
                setShowGame(false);
                play('switch');
                addHistory([
                    { type: 'command', content: `$ ${cmd}` },
                    { type: 'system', content: 'Space Blaster closed. Welcome back.' },
                ]);
            } else {
                addHistory([
                    { type: 'command', content: `$ ${cmd}` },
                    { type: 'system', content: 'Game active — type "exitgame" to return.' },
                ]);
            }
            return;
        }

        switch (command) {
            case 'help':
                response = `Available commands:
  help          — show this message
  whoami        — operator identity
  skills        — technical capabilities
  contact       — communication channels
  game / bored  — launch Space Blaster
  clear         — clear terminal
  date          — show current time
  matrix        — initiate matrix rain (5s)
  joke          — tell me a dev joke
  ascii         — print Braun T1000
  flip          — flip a coin
  quote         — random quote
  help --secret — 👀`;
                break;

            case 'help --secret':
                response = HELP_SECRET_HINT;
                play('konami');
                break;

            case 'whoami':
            case 'about':
                response = 'Name:   Ismaeel Ibrahim\nRole:   MBA Candidate\nFocus:  Operations, Supply Chain, SAP ERP';
                break;

            case 'skills':
            case 'specs':
                response = 'Business  →  Supply Chain, Sales, Operations Mgmt\nSystems   →  SAP ERP (SD/MM), Excel, Data Tracking\nDigital   →  Google Ads, SEO, Social Media Marketing';
                break;

            case 'contact':
            case 'email':
                response = 'Email     →  ismaeelibrahim.dps@gmail.com\nLinkedIn  →  linkedin.com/in/ismaeelibrahim';
                break;

            case 'hack':
            case 'game':
            case 'blast':
            case 'bored':
                setShowGame(true);
                play('switch');
                response = 'Launching Space Blaster…';
                break;

            case 'clear':
            case 'cls':
                setHistory([]);
                play('click');
                return;

            case 'date':
                response = new Date().toLocaleString();
                break;

            case 'matrix':
                setMatrixActive(true);
                play('powerOn');
                response = 'Initiating matrix rain… (5 seconds)';
                break;

            case 'joke': {
                response = JOKES[Math.floor(Math.random() * JOKES.length)];
                play('success');
                break;
            }

            case 'ascii':
                response = ASCII_BRAUN;
                break;

            case 'flip':
                response = Math.random() > 0.5 ? '🪙 Heads!' : '🪙 Tails!';
                play('click');
                break;

            case 'quote':
                response = QUOTES[Math.floor(Math.random() * QUOTES.length)];
                play('success');
                break;

            case 'coffee':
                response = ASCII_COFFEE + '\n  ☕ Here\'s your digital coffee. You\'re welcome.';
                play('success');
                break;

            case 'sudo':
                response = '[sudo] password for ismaeel:\n...\nNice try. You need root access AND a degree for this one.';
                type = 'error';
                play('error');
                break;

            case 'konami':
                response = '🎮 Activating Konami Easter Egg…';
                play('success');
                // Trigger the konami overlay via prop callback
                setTimeout(() => {
                    if (onKonami) onKonami();
                }, 300);
                break;

            case 'exitgame':
                response = 'No game is currently active.';
                type = 'error';
                break;

            case '':
                type = 'empty';
                break;

            default:
                response = `Command not found: "${command}"\nType "help" for available commands.`;
                type = 'error';
                play('error');
        }

        if (type !== 'empty') {
            if (type !== 'error') play('click');
            addHistory([
                { type: 'command', content: `$ ${cmd}` },
                { type, content: response },
            ]);
        } else {
            addHistory([{ type: 'command', content: '$ ' }]);
        }
    }, [showGame, play, addHistory, onKonami]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleCommand(input);
            setInput('');
        } else if (e.key.length === 1 || e.key === 'Backspace') {
            play('type');
        }
    };

    return (
        <section id="terminal" className="braun-section border-t border-braun-border bg-braun-surface">
            {showGame && <SpaceShooter onClose={() => { setShowGame(false); play('switch'); }} />}
            <div className="braun-container">

                <motion.div
                    className="flex items-center gap-3 mb-16"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                >
                    <span className="braun-tick" />
                    <span className="braun-label">Terminal</span>
                </motion.div>

                <motion.h2
                    className="text-braun-ink font-bold mb-10"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em' }}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                >
                    Interactive Console
                </motion.h2>

                <div className="braun-rule mb-10" />

                <motion.div
                    className="braun-card overflow-hidden"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    {/* Control strip */}
                    <div
                        className="px-5 py-3 flex items-center justify-between"
                        style={{ borderBottom: '1px solid #3a3632', background: 'linear-gradient(180deg, #2e2b28, #262320)' }}
                    >
                        <div className="flex items-center gap-3">
                            <div className="braun-grille" style={{ width: '28px', height: '16px', borderRadius: '2px', flexShrink: 0 }} />
                            <span className="braun-label">bash — ismaeel@portfolio</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#3a3632' }} />
                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#3a3632' }} />
                            <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{
                                    background: 'linear-gradient(145deg, #f8da22, #d4a800)',
                                    boxShadow: '1px 1px 3px rgba(0,0,0,0.6), 0 0 6px rgba(245,208,0,0.3)',
                                }}
                            />
                        </div>
                    </div>

                    {/* Screen */}
                    <div
                        ref={scrollContainerRef}
                        className="relative p-6 h-72 md:h-96 overflow-y-auto font-mono text-[13px] leading-[1.7]"
                        style={{
                            background: 'linear-gradient(145deg, #0a0907, #141210)',
                            boxShadow: 'inset 5px 5px 14px rgba(0,0,0,0.75), inset -1px -1px 3px rgba(255,255,255,0.015)',
                        }}
                        onClick={() => document.getElementById('terminal-input')?.focus()}
                    >
                        {/* Matrix overlay */}
                        {matrixActive && (
                            <canvas
                                ref={matrixCanvasRef}
                                style={{
                                    position: 'absolute', inset: 0,
                                    width: '100%', height: '100%',
                                    pointerEvents: 'none', opacity: 0.9,
                                }}
                            />
                        )}

                        <div className="space-y-0.5">
                            {history.map((entry, i) => (
                                <div
                                    key={i}
                                    className="whitespace-pre-wrap"
                                    style={{
                                        color: entry.type === 'error' ? '#c05050'
                                            : entry.type === 'command' ? '#f5d000'
                                                : '#5a7a50',
                                    }}
                                >
                                    {entry.content}
                                </div>
                            ))}
                            <div ref={bottomRef} />
                        </div>

                        <div className="flex items-center gap-2 mt-3">
                            <span className="font-bold" style={{ color: '#f5d000' }}>$</span>
                            <input
                                id="terminal-input"
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="bg-transparent border-none outline-none flex-1 focus:ring-0 cursor-text font-mono text-[13px]"
                                style={{ color: '#f5d000' }}
                                aria-label="Terminal Command Input"
                                autoComplete="off"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Terminal;
