import { useRef, useEffect, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { useSound } from '../hooks/useSound.jsx';

/* ═══════════════════════════════════════════════
   NEON ASSAULT — Galaga-style enemy movement
   States: ENTERING → FORMATION → DIVING → RETURNING
═══════════════════════════════════════════════ */
const PU_COLOR = { SHIELD: '#00ffcc', RAPID: '#ff9900', DOUBLE: '#cc44ff', BOMB: '#ff3355' };
const PU_ICON = { SHIELD: '🛡', RAPID: '⚡', DOUBLE: '🔮', BOMB: '💥' };
const PU_LABEL = { SHIELD: 'SHIELD RESTORED', RAPID: 'RAPID FIRE', DOUBLE: 'DOUBLE SHOT', BOMB: 'SCREEN CLEARED' };
const E_COL = { scout: '#ffee00', fighter: '#ff8800', interceptor: '#ee00cc' };

// --- formation grid layout ---
const FORM_ROWS = 3, FORM_COLS = 8;
const FORM_TOP = 70;   // y of first row
const FORM_GAPX = 70, FORM_GAPY = 52;

const formSlot = (col, row, canvasW) => ({
    x: canvasW / 2 - (FORM_COLS - 1) * FORM_GAPX / 2 + col * FORM_GAPX,
    y: FORM_TOP + row * FORM_GAPY,
});

const SpaceShooter = ({ onClose }) => {
    const wrapRef = useRef(null);
    const canvasRef = useRef(null);

    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [victory, setVictory] = useState(false);
    const [started, setStarted] = useState(false);
    const [highScore, setHighScore] = useState(() => +(localStorage.getItem('neonHi') ?? 0));
    const [wave, setWave] = useState(1);
    const [bossMode, setBossMode] = useState(false);
    const [hp, setHp] = useState(100);
    const [combo, setCombo] = useState(0);
    const [puLabel, setPuLabel] = useState(null);

    const joyRef = useRef({ active: false, startX: 0, startY: 0, dx: 0, dy: 0, id: -1 });
    const fireRef = useRef(false);
    const gs = useRef(null);

    // ── Audio engine ─────────────────────────────
    const { muted } = useSound();
    const acRef = useRef(null);
    const mutRef = useRef(muted);
    useEffect(() => { mutRef.current = muted; }, [muted]);

    // Lazily get/create AudioContext
    const getAC = useCallback(() => {
        if (!acRef.current) acRef.current = new (window.AudioContext || window.webkitAudioContext)();
        if (acRef.current.state === 'suspended') acRef.current.resume();
        return acRef.current;
    }, []);

    // Procedural synthesiser — all sounds generated on demand
    const sfx = useCallback((type) => {
        if (mutRef.current) return;
        try {
            const ac = getAC();
            const now = ac.currentTime;
            const master = ac.createGain();
            master.connect(ac.destination);

            if (type === 'shoot') {
                // Short laser zap: square wave, pitch drop
                const osc = ac.createOscillator();
                const g = ac.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(880, now);
                osc.frequency.exponentialRampToValueAtTime(220, now + 0.07);
                g.gain.setValueAtTime(0.18, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.connect(g); g.connect(master);
                osc.start(now); osc.stop(now + 0.09);

            } else if (type === 'hit') {
                // Soft impact thud
                const buf = ac.createBuffer(1, ac.sampleRate * 0.06, ac.sampleRate);
                const d = buf.getChannelData(0);
                for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
                const src = ac.createBufferSource();
                const g = ac.createGain();
                const lp = ac.createBiquadFilter();
                lp.type = 'lowpass'; lp.frequency.value = 800;
                src.buffer = buf;
                g.gain.setValueAtTime(0.25, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                src.connect(lp); lp.connect(g); g.connect(master);
                src.start(now);

            } else if (type === 'explode') {
                // Big noise burst + low punch
                const buf = ac.createBuffer(1, ac.sampleRate * 0.35, ac.sampleRate);
                const d = buf.getChannelData(0);
                for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.5);
                const src = ac.createBufferSource();
                const lp = ac.createBiquadFilter();
                const g = ac.createGain();
                lp.type = 'lowpass'; lp.frequency.value = 1100;
                src.buffer = buf;
                g.gain.setValueAtTime(0.55, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                src.connect(lp); lp.connect(g); g.connect(master);
                src.start(now);
                // Low kick underneath
                const kick = ac.createOscillator();
                const kg = ac.createGain();
                kick.frequency.setValueAtTime(120, now);
                kick.frequency.exponentialRampToValueAtTime(30, now + 0.2);
                kg.gain.setValueAtTime(0.5, now);
                kg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                kick.connect(kg); kg.connect(master);
                kick.start(now); kick.stop(now + 0.25);

            } else if (type === 'playerHit') {
                // Shield-drain buzz: distorted low freq
                const osc = ac.createOscillator();
                const g = ac.createGain();
                const hp = ac.createBiquadFilter();
                hp.type = 'highpass'; hp.frequency.value = 200;
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, now);
                osc.frequency.linearRampToValueAtTime(60, now + 0.25);
                g.gain.setValueAtTime(0.4, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                osc.connect(hp); hp.connect(g); g.connect(master);
                osc.start(now); osc.stop(now + 0.3);

            } else if (type === 'pickup') {
                // Rising two-tone chime
                [440, 660].forEach((f, i) => {
                    const osc = ac.createOscillator();
                    const g = ac.createGain();
                    osc.type = 'sine';
                    osc.frequency.value = f;
                    g.gain.setValueAtTime(0, now + i * 0.08);
                    g.gain.linearRampToValueAtTime(0.22, now + i * 0.08 + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
                    osc.connect(g); g.connect(master);
                    osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.2);
                });

            } else if (type === 'waveClear') {
                // Bright 3-note ascending fanfare
                [523, 659, 784].forEach((f, i) => {
                    const osc = ac.createOscillator();
                    const g = ac.createGain();
                    osc.type = 'triangle';
                    osc.frequency.value = f;
                    g.gain.setValueAtTime(0, now + i * 0.12);
                    g.gain.linearRampToValueAtTime(0.28, now + i * 0.12 + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.22);
                    osc.connect(g); g.connect(master);
                    osc.start(now + i * 0.12); osc.stop(now + i * 0.12 + 0.25);
                });

            } else if (type === 'bossAppear') {
                // Deep ominous drone swell
                [55, 73.4, 82.4].forEach((f, i) => {
                    const osc = ac.createOscillator();
                    const g = ac.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.value = f;
                    g.gain.setValueAtTime(0, now);
                    g.gain.linearRampToValueAtTime(0.22 - i * 0.05, now + 0.5);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
                    osc.connect(g); g.connect(master);
                    osc.start(now); osc.stop(now + 2);
                });

            } else if (type === 'gameOver') {
                // Descending minor tones
                [523, 440, 349, 262].forEach((f, i) => {
                    const osc = ac.createOscillator();
                    const g = ac.createGain();
                    osc.type = 'triangle';
                    osc.frequency.value = f;
                    const t = now + i * 0.18;
                    g.gain.setValueAtTime(0.3, t);
                    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
                    osc.connect(g); g.connect(master);
                    osc.start(t); osc.stop(t + 0.35);
                });

            } else if (type === 'victory') {
                // Bright ascending major fanfare
                [523, 659, 784, 1047].forEach((f, i) => {
                    const osc = ac.createOscillator();
                    const g = ac.createGain();
                    osc.type = 'triangle';
                    osc.frequency.value = f;
                    const t = now + i * 0.14;
                    g.gain.setValueAtTime(0.3, t);
                    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
                    osc.connect(g); g.connect(master);
                    osc.start(t); osc.stop(t + 0.4);
                });
            }

            // Auto-disconnect master after 3s
            setTimeout(() => { try { master.disconnect(); } catch (_) { } }, 3000);
        } catch (_) { }
    }, [getAC]);

    const mkEnemy = useCallback((type, col, row, canvasW, canvasH) => {
        const ecol = E_COL[type];
        const cfg = { scout: { hp: 32, w: 38, h: 38, score: 100 }, fighter: { hp: 65, w: 50, h: 50, score: 250 }, interceptor: { hp: 48, w: 44, h: 44, score: 320 } }[type];
        const slot = formSlot(col, row, canvasW);

        // Entry path: come in from top in a big arc
        const side = col < FORM_COLS / 2 ? -1 : 1;
        const arcCx = canvasW / 2 + side * 300;
        return {
            x: slot.x + side * canvasW * 0.55,
            y: -60,
            vx: 0, vy: 0,
            w: cfg.w, h: cfg.h,
            hp: cfg.hp, maxHp: cfg.hp,
            type, color: ecol,
            score: cfg.score,
            // Formation slot
            slotX: slot.x, slotY: slot.y,
            col, row,
            // State machine
            state: 'ENTERING',   // ENTERING | FORMATION | DIVING | RETURNING
            entryT: 0,           // 0→1 progress along entry arc
            arcCx,               // entry arc control point x
            arcCy: canvasH * 0.5,// entry arc control point y
            // Dive path (set when diving starts)
            diveT: 0,
            diveSx: 0, diveSy: 0,  // dive start
            diveCx: 0, diveCy: 0,  // dive bezier control
            diveEx: 0, diveEy: 0,  // dive end (below screen)
            // Return path
            retT: 0,
            // Misc
            lastFire: 0, rot: 0,
            thrusterTrail: [],
        };
    }, []);

    useEffect(() => {
        if (!started) return;
        const wrap = wrapRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let raf;
        const st = gs.current;

        // Canvas sizing
        const syncSize = () => {
            const { width, height } = wrap.getBoundingClientRect();
            canvas.width = width;
            canvas.height = height;
        };
        const ro = new ResizeObserver(syncSize);
        ro.observe(wrap);
        syncSize();

        const W = () => canvas.width;
        const H = () => canvas.height;

        // Stars
        st.stars = Array.from({ length: 280 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            layer: Math.floor(Math.random() * 3),
            size: Math.random() * 1.4 + 0.2,
        }));
        st.player.x = W() / 2;
        st.player.y = H() - 160;

        // Input
        const onKD = e => { if (e.code === 'Escape') onClose(); st.keys[e.code] = true; e.preventDefault(); };
        const onKU = e => { st.keys[e.code] = false; };
        window.addEventListener('keydown', onKD);
        window.addEventListener('keyup', onKU);
        const onTS = e => {
            e.preventDefault();[...e.changedTouches].forEach(t => {
                if (t.clientX < W() / 2) joyRef.current = { active: true, startX: t.clientX, startY: t.clientY, dx: 0, dy: 0, id: t.identifier };
                else fireRef.current = true;
            });
        };
        const onTM = e => {
            e.preventDefault();[...e.changedTouches].forEach(t => {
                if (t.identifier === joyRef.current.id) {
                    joyRef.current.dx = Math.max(-1, Math.min(1, (t.clientX - joyRef.current.startX) / 55));
                    joyRef.current.dy = Math.max(-1, Math.min(1, (t.clientY - joyRef.current.startY) / 55));
                }
            });
        };
        const onTE = e => {
            [...e.changedTouches].forEach(t => {
                if (t.identifier === joyRef.current.id) joyRef.current = { active: false, startX: 0, startY: 0, dx: 0, dy: 0, id: -1 };
                else fireRef.current = false;
            });
        };
        canvas.addEventListener('touchstart', onTS, { passive: false });
        canvas.addEventListener('touchmove', onTM, { passive: false });
        canvas.addEventListener('touchend', onTE, { passive: false });

        // Helpers
        const addParticles = (x, y, color, n = 20, spd = 8) => {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, s = Math.random() * spd;
                st.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.026 + Math.random() * 0.02, r: 1 + Math.random() * 3, color, ring: false });
            }
        };
        const addRing = (x, y, color) => st.particles.push({ x, y, vx: 0, vy: 0, life: 1, decay: 0.04, r: 4, color, ring: true });

        const spawnPU = (x, y) => {
            if (Math.random() > 0.28) return;
            const types = ['SHIELD', 'RAPID', 'DOUBLE', 'BOMB'];
            st.powerups.push({ x, y, vy: 2, type: types[Math.floor(Math.random() * types.length)], w: 28, h: 28, life: 1, pulse: 0 });
        };

        const damagePlayer = dmg => {
            const p = st.player;
            if (p.inv > 0) return;
            p.hp -= dmg; p.inv = 70; st.shake += 14;
            setHp(Math.max(0, Math.round(p.hp)));
            if (p.hp <= 0) endGame(false);
        };

        const endGame = win => {
            st.playing = false;
            sfx(win ? 'victory' : 'gameOver');
            const sc = st.score;
            if (sc > highScore) { setHighScore(sc); localStorage.setItem('neonHi', sc); }
            setScore(sc); setGameOver(true); setVictory(win); setStarted(false);
        };

        const hitTest = (a, b, s = 0.72) => {
            const aw = ((a.w ?? 10) * s) / 2, ah = ((a.h ?? 10) * s) / 2;
            const bw = ((b.w ?? 10) * s) / 2, bh = ((b.h ?? 10) * s) / 2;
            return Math.abs(a.x - b.x) < aw + bw && Math.abs(a.y - b.y) < ah + bh;
        };

        // Quadratic bezier
        const bez = (t, p0, p1, p2) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;

        // Spawn a wave of enemies into formation
        const spawnWave = (types, w) => {
            const waves = {
                1: { rows: [[0, 'scout'], [1, 'scout'], [2, 'scout']] },
                2: { rows: [[0, 'fighter'], [1, 'scout'], [2, 'scout']] },
                3: { rows: [[0, 'fighter'], [1, 'interceptor'], [2, 'scout']] },
            };
            const cfg = waves[w] ?? waves[3];
            cfg.rows.forEach(([row, type]) => {
                for (let col = 0; col < FORM_COLS; col++) {
                    const delay = (col + row * FORM_COLS) * 80; // stagger entry
                    setTimeout(() => {
                        if (!st.playing) return;
                        st.enemies.push(mkEnemy(type, col, row, W(), H()));
                    }, delay);
                }
            });
        };

        // Boss
        const spawnBoss = () => {
            st.boss = { x: W() / 2, y: -200, w: 160, h: 140, hp: 4000, maxHp: 4000, lastFire: 0, entryDone: false, sweepT: 0 };
            sfx('bossAppear');
        };

        let diveTimer = 0;
        const tryTriggerDive = ts => {
            if (ts - diveTimer < 2200) return;
            const eligible = st.enemies.filter(e => e.state === 'FORMATION');
            if (eligible.length === 0) return;
            const e = eligible[Math.floor(Math.random() * eligible.length)];
            const p = st.player;
            e.state = 'DIVING';
            e.diveT = 0;
            e.diveSx = e.x; e.diveSy = e.y;
            // Bezier: control point swoops toward player x
            e.diveCx = p.x + (Math.random() - 0.5) * 200;
            e.diveCy = (e.y + p.y) / 2 + (Math.random() - 0.5) * 80;
            e.diveEx = p.x + (Math.random() - 0.5) * 160;
            e.diveEy = H() + 60;
            diveTimer = ts;
        };

        // ── MAIN LOOP ────────────────────────────────
        const loop = ts => {
            try {
                const w = W(), h = H();
                ctx.save();
                ctx.fillStyle = '#03020a'; ctx.fillRect(0, 0, w, h);
                if (st.shake > 0) {
                    ctx.translate((Math.random() - .5) * st.shake * .8, (Math.random() - .5) * st.shake * .5);
                    st.shake *= 0.84; if (st.shake < 0.4) st.shake = 0;
                }

                drawBg(ctx, w, h, st);
                if (st.playing) {
                    updatePlayer(st, w, h, ts);
                    updateFormation(st, w, ts);
                    updateEnemies(st, w, h, ts);
                    tryTriggerDive(ts);
                    updateBoss(st, w, h, ts);
                    updateMisc(st, h);
                    checkCollisions(st, w, h);
                }
                drawAll(ctx, st);
                drawFX(ctx, w, h);
                ctx.restore();
                st.frame++;
                raf = requestAnimationFrame(loop);
            } catch (err) { console.error(err); cancelAnimationFrame(raf); }
        };

        // ── BACKGROUND ───────────────────────────────
        const drawBg = (ctx, w, h, st) => {
            const sm = (st.keys['ArrowUp'] || st.keys['KeyW']) ? 3.5 : 1;
            st.stars.forEach(s => {
                const spd = [0.4, 1, 2.2][s.layer];
                ctx.globalAlpha = [0.3, 0.6, 0.9][s.layer] * (0.7 + Math.random() * 0.3);
                ctx.fillStyle = s.layer === 2 ? '#fff' : '#aaccff';
                ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (s.layer * .4 + .6), 0, Math.PI * 2); ctx.fill();
                s.y += spd * sm; if (s.y > h + 4) { s.y = -4; s.x = Math.random() * w; }
            });
            ctx.globalAlpha = 1;
            // Faint grid
            ctx.save();
            ctx.strokeStyle = `rgba(0,200,80,${0.04 + Math.sin(st.frame * .03) * .015})`;
            ctx.lineWidth = 0.55;
            ctx.beginPath();
            const gridY = (st.frame * 2) % 60;
            for (let x2 = 0; x2 < w; x2 += 110) { ctx.moveTo(x2, 0); ctx.lineTo(x2, h); }
            for (let y2 = h; y2 > h * .12; y2 -= 28) { const yy = y2 + gridY * (y2 / h); if (yy < h) { ctx.moveTo(0, yy); ctx.lineTo(w, yy); } }
            ctx.stroke();
            ctx.restore();
        };

        // ── PLAYER UPDATE ────────────────────────────
        const updatePlayer = (st, w, h, ts) => {
            const p = st.player, a = 1.7, joy = joyRef.current;
            if (joy.active) { p.vx += joy.dx * a; p.vy += joy.dy * a; }
            else {
                if (st.keys['ArrowLeft'] || st.keys['KeyA']) p.vx -= a;
                if (st.keys['ArrowRight'] || st.keys['KeyD']) p.vx += a;
                if (st.keys['ArrowUp'] || st.keys['KeyW']) p.vy -= a;
                if (st.keys['ArrowDown'] || st.keys['KeyS']) p.vy += a;
            }
            p.vx *= 0.87; p.vy *= 0.87;
            p.rot += (p.vx * .045 - p.rot) * .14;
            p.x = Math.max(28, Math.min(w - 28, p.x + p.vx));
            p.y = Math.max(h * .4, Math.min(h - 28, p.y + p.vy)); // keep player in lower 60%
            if (p.inv > 0) p.inv--;
            if (p.rapid > 0) p.rapid--;
            if (p.doubleFire > 0) p.doubleFire--;

            p.thrusterTrail.push({ x: p.x + Math.sin(p.rot) * 5, y: p.y + 22, life: 1 });
            p.thrusterTrail = p.thrusterTrail.filter(t => { t.life -= 0.09; return t.life > 0; });

            const fr = p.rapid > 0 ? 50 : 120;
            if ((st.keys['Space'] || fireRef.current) && ts - st.lastShot > fr) {
                const lv = p.wLv + (p.doubleFire > 0 ? 1 : 0);
                st.bullets.push({ x: p.x, y: p.y - 24, vx: p.vx * .1, vy: -20, w: 4, h: 24, color: '#44ff88', dmg: 10, trail: [] });
                if (lv >= 2) {
                    st.bullets.push({ x: p.x - 20, y: p.y - 4, vx: -1.5, vy: -18, w: 3, h: 18, color: '#00ccff', dmg: 7, trail: [] });
                    st.bullets.push({ x: p.x + 20, y: p.y - 4, vx: 1.5, vy: -18, w: 3, h: 18, color: '#00ccff', dmg: 7, trail: [] });
                }
                if (lv >= 3) {
                    st.bullets.push({ x: p.x - 40, y: p.y + 4, vx: -3, vy: -15, w: 3, h: 14, color: '#ff44ff', dmg: 8, trail: [] });
                    st.bullets.push({ x: p.x + 40, y: p.y + 4, vx: 3, vy: -15, w: 3, h: 14, color: '#ff44ff', dmg: 8, trail: [] });
                }
                p.vy += 1.2; st.shake += 1.2; st.lastShot = ts;
                sfx('shoot');
            }
        };

        // ── FORMATION OSCILLATION (shared group offset) ──
        // enemies in FORMATION follow this global x drift
        const updateFormation = (st, w, ts) => {
            // Slow left-right sweep
            st.formOscT = (st.formOscT ?? 0) + 0.012;
            st.formOffX = Math.sin(st.formOscT) * (w * .20);
            // Slowly descend over time (wave difficulty)
            st.formOffY = (st.formOffY ?? 0) + 0.08;
        };

        // ── ENEMIES STATE MACHINE ────────────────────
        const updateEnemies = (st, w, h, ts) => {
            const ENTRY_SPEED = 0.018;
            const DIVE_SPEED = 0.016;
            const SNAP_DIST = 6;

            st.enemies.forEach(e => {
                // ── ENTERING ──────────────────────────
                if (e.state === 'ENTERING') {
                    e.entryT = Math.min(1, e.entryT + ENTRY_SPEED);
                    const t = e.entryT;
                    // Quadratic bezier: start → arc → slot
                    const tx = formSlot(e.col, e.row, w).x + st.formOffX;
                    const ty = formSlot(e.col, e.row, w).y + Math.min(st.formOffY ?? 0, 60);
                    e.x = bez(t, e.diveSx ?? e.x, e.arcCx, tx);
                    e.y = bez(t, e.diveSy ?? e.y, e.arcCy, ty);
                    e.rot = Math.atan2(e.y - (e._py ?? e.y), e.x - (e._px ?? e.x));
                    e._px = e.x; e._py = e.y;
                    if (e.entryT >= 1) e.state = 'FORMATION';
                }
                // ── FORMATION ─────────────────────────
                else if (e.state === 'FORMATION') {
                    const tx = formSlot(e.col, e.row, w).x + st.formOffX;
                    const ty = formSlot(e.col, e.row, w).y + Math.min(st.formOffY ?? 0, 80);
                    e.x += (tx - e.x) * 0.09;
                    e.y += (ty - e.y) * 0.09;
                    // Aim nose at player
                    e.rot = Math.atan2(st.player.y - e.y, st.player.x - e.x) - Math.PI / 2;
                    // Formation shooting
                    if (ts - (e.lastFire ?? 0) > 2200 + Math.random() * 800 && e.y > 0) {
                        const ang = Math.atan2(st.player.y - e.y, st.player.x - e.x);
                        const spd = e.type === 'interceptor' ? 7 : 5.5;
                        st.eBullets.push({ x: e.x, y: e.y + e.h / 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 5.5, color: '#ff2244', dmg: 10, w: 11, h: 11, trail: [] });
                        e.lastFire = ts;
                    }
                }
                // ── DIVING ────────────────────────────
                else if (e.state === 'DIVING') {
                    e.diveT = Math.min(1, e.diveT + DIVE_SPEED * (e.type === 'interceptor' ? 1.4 : 1));
                    const t = e.diveT;
                    e.x = bez(t, e.diveSx, e.diveCx, e.diveEx);
                    e.y = bez(t, e.diveSy, e.diveCy, e.diveEy);
                    // aim along dive path
                    const tx2 = bez(Math.min(1, t + 0.05), e.diveSx, e.diveCx, e.diveEx);
                    const ty2 = bez(Math.min(1, t + 0.05), e.diveSy, e.diveCy, e.diveEy);
                    e.rot = Math.atan2(ty2 - e.y, tx2 - e.x);
                    // Shoot during dive
                    if (ts - (e.lastFire ?? 0) > 600 + Math.random() * 300) {
                        const ang = Math.atan2(st.player.y - e.y, st.player.x - e.x);
                        st.eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 6, vy: Math.sin(ang) * 6, r: 6, color: '#ff3366', dmg: 12, w: 12, h: 12, trail: [] });
                        e.lastFire = ts;
                    }
                    // Exit bottom → respawn at top as RETURNING
                    if (e.diveT >= 1) {
                        e.state = 'RETURNING';
                        e.retT = 0;
                        // Arch back up from below
                        const slot = formSlot(e.col, e.row, w);
                        e.diveSx = e.x; e.diveSy = e.y;
                        e.diveCx = slot.x + (Math.random() - .5) * 300; e.diveCy = h + 180;
                        e.diveEx = slot.x + (st.formOffX ?? 0);
                        e.diveEy = slot.y + Math.min(st.formOffY ?? 0, 80);
                    }
                }
                // ── RETURNING (loop back up) ──────────
                else if (e.state === 'RETURNING') {
                    e.retT = Math.min(1, e.retT + ENTRY_SPEED);
                    const t = e.retT;
                    e.x = bez(t, e.diveSx, e.diveCx, e.diveEx);
                    e.y = bez(t, e.diveSy, e.diveCy, e.diveEy);
                    const tx2 = bez(Math.min(1, t + 0.05), e.diveSx, e.diveCx, e.diveEx);
                    const ty2 = bez(Math.min(1, t + 0.05), e.diveSy, e.diveCy, e.diveEy);
                    e.rot = Math.atan2(ty2 - e.y, tx2 - e.x);
                    if (e.retT >= 1) { e.state = 'FORMATION'; e.rot = 0; }
                }

                // Thruster trail
                e.thrusterTrail.push({ x: e.x, y: e.y + e.h * .5, life: 1 });
                e.thrusterTrail = e.thrusterTrail.filter(t => { t.life -= 0.1; return t.life > 0; });
            });
        };

        // ── BOSS ────────────────────────────────────
        const updateBoss = (st, w, h, ts) => {
            if (!st.boss) return;
            const b = st.boss;
            if (!b.entryDone) { b.y = Math.min(b.y + 3, 120); if (b.y >= 120) b.entryDone = true; }
            else { b.sweepT += 0.016; b.x += Math.sin(b.sweepT) * 3; b.x = Math.max(90, Math.min(w - 90, b.x)); }
            const phase = b.hp < b.maxHp * .5 ? 2 : 1, fd = phase === 2 ? 450 : 700;
            if (ts - b.lastFire > fd && b.entryDone) {
                const spread = phase === 2 ? 6 : 5;
                for (let i = -spread; i <= spread; i++) {
                    const ang = Math.atan2(st.player.y - b.y, st.player.x - b.x) + i * 0.12;
                    const spd = phase === 2 ? 7.5 : 6;
                    st.eBullets.push({ x: b.x + i * 16, y: b.y + 70, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd + 1.5, r: 8, color: '#ff0000', dmg: 14, w: 16, h: 16, trail: [] });
                }
                b.lastFire = ts;
            }
        };

        // ── WAVE CONTROL ────────────────────────────
        const checkWaveComplete = () => {
            if (st.wave >= 4) return;
            const alive = st.enemies.filter(e => e.state !== 'DEAD');
            if (alive.length === 0 && !st.waveSpawning) {
                st.wave++;
                setWave(st.wave);
                st.player.hp = Math.min(st.player.hp + 40, st.player.maxHp);
                st.player.wLv = Math.min(st.player.wLv + 1, 3);
                setHp(Math.round(st.player.hp));
                addParticles(W() / 2, H() / 2, '#f5d000', 70, 16);
                sfx('waveClear');
                if (st.wave === 4) { setBossMode(true); spawnBoss(); }
                else { st.waveSpawning = true; spawnWave(null, st.wave); setTimeout(() => { st.waveSpawning = false; }, 4000); }
            }
        };

        const updateMisc = (st, h) => {
            // Bullets
            st.bullets = st.bullets.filter(b => b.y > -80 && b.x > -30 && b.x < W() + 30);
            st.bullets.forEach(b => { b.trail.push({ x: b.x, y: b.y + b.h * .5 }); if (b.trail.length > 8) b.trail.shift(); b.x += b.vx; b.y += b.vy; });
            st.eBullets = st.eBullets.filter(b => b.y < h + 80 && b.x > -50 && b.x < W() + 50);
            st.eBullets.forEach(b => { b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 6) b.trail.shift(); b.x += b.vx; b.y += b.vy; });
            // PUs
            st.powerups.forEach(p => { p.y += p.vy; p.life -= 0.002; p.pulse = (p.pulse ?? 0) + 0.12; });
            st.powerups = st.powerups.filter(p => p.y < h + 50 && p.life > 0);
            // Particles
            st.particles = st.particles.filter(p => p.life > 0);
            st.particles.forEach(p => { if (p.ring) { p.r += 3.8; } else { p.x += p.vx; p.y += p.vy; p.vy += 0.06; } p.life -= p.decay; });
            checkWaveComplete();
        };

        // ── COLLISIONS ───────────────────────────────
        const checkCollisions = st => {
            const bKill = new Set(), eKill = new Set(), ebKill = new Set();
            const p = st.player;

            st.bullets.forEach((b, bi) => {
                if (bKill.has(bi)) return;
                st.enemies.forEach((e, ei) => {
                    if (bKill.has(bi) || eKill.has(ei)) return;
                    if (!hitTest({ x: b.x, y: b.y, w: b.w, h: b.h }, { x: e.x, y: e.y, w: e.w, h: e.h })) return;
                    e.hp -= (b.dmg ?? 10); bKill.add(bi);
                    addParticles(b.x, b.y, '#fff', 5, 5);
                    sfx('hit');
                    if (e.hp <= 0) {
                        eKill.add(ei);
                        const now = performance.now();
                        if (now - st.comboTs < 2000) st.combo++; else st.combo = 1;
                        st.comboTs = now; setCombo(st.combo);
                        const mul = Math.min(st.combo, 6);
                        st.score += e.score * mul; setScore(st.score);
                        st.shake += 4;
                        addParticles(e.x, e.y, E_COL[e.type], 30, 11);
                        addRing(e.x, e.y, E_COL[e.type]);
                        spawnPU(e.x, e.y);
                        sfx('explode');
                    }
                });
                if (st.boss && !bKill.has(bi)) {
                    const bo = st.boss;
                    if (hitTest({ x: b.x, y: b.y, w: b.w, h: b.h }, { x: bo.x, y: bo.y, w: bo.w, h: bo.h })) {
                        bo.hp -= (b.dmg ?? 10); bKill.add(bi);
                        addParticles(b.x, b.y, '#ffaa00', 4, 4);
                        if (bo.hp <= 0) {
                            addParticles(bo.x, bo.y, '#ff2200', 120, 20);
                            addRing(bo.x, bo.y, '#ff4400'); addRing(bo.x, bo.y, '#ffaa00');
                            st.boss = null; st.score += 50000; setScore(st.score);
                            endGame(true);
                        }
                    }
                }
            });

            st.eBullets.forEach((b, bi) => {
                if (ebKill.has(bi)) return;
                if (!hitTest({ x: b.x, y: b.y, w: b.w, h: b.h }, { x: p.x, y: p.y, w: 34, h: 34 })) return;
                ebKill.add(bi); damagePlayer(b.dmg ?? 10);
                sfx('playerHit');
                addParticles(p.x, p.y, '#00ffff', 10, 7);
            });

            st.enemies.forEach((e, ei) => {
                if (eKill.has(ei)) return;
                if (e.state !== 'DIVING' && e.state !== 'RETURNING') return; // only collide when in dive
                if (!hitTest({ x: e.x, y: e.y, w: e.w, h: e.h }, { x: p.x, y: p.y, w: 36, h: 36 })) return;
                eKill.add(ei); damagePlayer(30);
                sfx('playerHit');
                addParticles(e.x, e.y, '#ff4400', 24, 10); addRing(e.x, e.y, E_COL[e.type]);
            });

            st.powerups = st.powerups.filter(pu => {
                if (!hitTest({ x: pu.x, y: pu.y, w: pu.w, h: pu.h }, { x: p.x, y: p.y, w: 64, h: 64 })) return true;
                applyPU(pu.type, st); addParticles(pu.x, pu.y, PU_COLOR[pu.type], 22, 9);
                sfx('pickup');
                return false;
            });

            st.bullets = st.bullets.filter((_, i) => !bKill.has(i));
            st.eBullets = st.eBullets.filter((_, i) => !ebKill.has(i));
            st.enemies = st.enemies.filter((_, i) => !eKill.has(i));
        };

        const applyPU = (type, st) => {
            const p = st.player;
            if (type === 'SHIELD') { p.hp = Math.min(p.hp + 40, p.maxHp); setHp(Math.round(p.hp)); }
            if (type === 'RAPID') p.rapid = 380;
            if (type === 'DOUBLE') p.doubleFire = 380;
            if (type === 'BOMB') {
                st.enemies.forEach(e => { addParticles(e.x, e.y, E_COL[e.type], 18, 10); addRing(e.x, e.y, E_COL[e.type]); });
                st.score += st.enemies.length * 60; setScore(st.score);
                st.enemies = []; st.shake += 22;
            }
            setPuLabel(PU_LABEL[type]);
            setTimeout(() => setPuLabel(null), 2200);
        };

        // ── DRAW ─────────────────────────────────────
        const drawAll = (ctx, st) => {
            // Rings + particles
            st.particles.forEach(pt => {
                ctx.save(); ctx.globalAlpha = Math.max(0, pt.life);
                if (pt.ring) { ctx.strokeStyle = pt.color; ctx.lineWidth = 2.5; ctx.shadowBlur = 14; ctx.shadowColor = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.stroke(); }
                else { ctx.fillStyle = pt.color; ctx.shadowBlur = 8; ctx.shadowColor = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
                ctx.restore();
            });
            // PUs
            st.powerups.forEach(pu => {
                ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(pu.pulse) * .4; ctx.shadowBlur = 18; ctx.shadowColor = PU_COLOR[pu.type];
                const s = 1 + Math.sin(pu.pulse) * .12; ctx.translate(pu.x, pu.y); ctx.scale(s, s);
                ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(PU_ICON[pu.type], 0, 0);
                ctx.strokeStyle = PU_COLOR[pu.type]; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
            });
            // Trails (enemies+player)
            [...st.enemies, { thrusterTrail: st.player.thrusterTrail, color: '#00aaff', type: 'player' }].forEach(e => {
                const col = e.type === 'player' ? (st.player.rapid > 0 ? '#ff8800' : st.player.doubleFire > 0 ? '#aa44ff' : '#00aaff') : E_COL[e.type] ?? '#fff';
                e.thrusterTrail.forEach((t, i) => {
                    ctx.save(); ctx.globalAlpha = t.life * .6; ctx.fillStyle = col; ctx.shadowBlur = 6; ctx.shadowColor = col;
                    ctx.beginPath(); ctx.arc(t.x, t.y, (i / e.thrusterTrail.length) * 4.5 + .5, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                });
            });
            // Bullets
            st.bullets.forEach(b => {
                b.trail.forEach((t, i) => { ctx.save(); ctx.globalAlpha = (i / b.trail.length) * .45; ctx.fillStyle = b.color; ctx.shadowBlur = 5; ctx.shadowColor = b.color; ctx.fillRect(t.x - b.w / 2, t.y - (b.h / b.trail.length) * i, b.w * (0.3 + .7 * i / b.trail.length), 4); ctx.restore(); });
                ctx.save(); ctx.fillStyle = b.color; ctx.shadowBlur = 14; ctx.shadowColor = b.color; ctx.fillRect(b.x - b.w / 2, b.y - b.h, b.w, b.h); ctx.restore();
            });
            st.eBullets.forEach(b => {
                b.trail.forEach((t, i) => { ctx.save(); ctx.globalAlpha = (i / b.trail.length) * .35; ctx.fillStyle = b.color; ctx.shadowBlur = 5; ctx.shadowColor = b.color; ctx.beginPath(); ctx.arc(t.x, t.y, b.r * (.3 + .7 * i / b.trail.length), 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
                ctx.save(); ctx.fillStyle = b.color; ctx.shadowBlur = 18; ctx.shadowColor = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            });
            // Enemies
            st.enemies.forEach(e => drawEnemy(ctx, e));
            if (st.boss) drawBoss(ctx, st.boss, st.frame);
            // Player
            drawPlayer(ctx, st.player, st.frame);
        };

        const drawPlayer = (ctx, p, frame) => {
            if (p.inv > 0 && Math.floor(p.inv / 5) % 2 === 0) return;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            const col = p.rapid > 0 ? '#ff8800' : p.doubleFire > 0 ? '#cc44ff' : '#00ffcc';
            ctx.shadowBlur = 22; ctx.shadowColor = col;
            ctx.fillStyle = col + '20'; ctx.strokeStyle = col; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -30); ctx.lineTo(18, 12); ctx.lineTo(28, 22); ctx.lineTo(12, 10); ctx.lineTo(0, 16); ctx.lineTo(-12, 10); ctx.lineTo(-28, 22); ctx.lineTo(-18, 12);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col + '66'; ctx.beginPath(); ctx.ellipse(0, -10, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = col + 'cc'; ctx.lineWidth = 1.2; ctx.stroke();
            [-14, 14].forEach(ox => {
                ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(ox - 4, 10, 8, 12);
                ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(ox - 4, 10, 8, 12);
                const fl = 2 + Math.sin(frame * .4 + ox) * 2;
                const eg = ctx.createRadialGradient(ox, 24, 0, ox, 24, 6 + fl);
                eg.addColorStop(0, col + 'cc'); eg.addColorStop(1, 'transparent');
                ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ox, 24, 6 + fl, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();
        };

        const drawEnemy = (ctx, e) => {
            ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
            const col = e.color;
            ctx.shadowBlur = 16; ctx.shadowColor = col; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.fillStyle = col + '22';
            ctx.beginPath();
            if (e.type === 'scout') {
                ctx.moveTo(0, -24); ctx.lineTo(14, 8); ctx.lineTo(6, 14); ctx.lineTo(0, 8); ctx.lineTo(-6, 14); ctx.lineTo(-14, 8);
            } else if (e.type === 'fighter') {
                ctx.moveTo(0, -28); ctx.lineTo(10, 0); ctx.lineTo(30, 8); ctx.lineTo(16, -4); ctx.lineTo(10, 12); ctx.lineTo(0, 4); ctx.lineTo(-10, 12); ctx.lineTo(-16, -4); ctx.lineTo(-30, 8); ctx.lineTo(-10, 0);
            } else {
                ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.moveTo(0, -26); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            if (e.hp < e.maxHp) { const pct = Math.max(0, e.hp / e.maxHp); ctx.fillStyle = '#111'; ctx.fillRect(-18, -34, 36, 4); ctx.fillStyle = pct > .5 ? '#00ff88' : pct > .25 ? '#ffaa00' : '#ff2244'; ctx.fillRect(-18, -34, 36 * pct, 4); }
            ctx.restore();
        };

        const drawBoss = (ctx, boss, frame) => {
            ctx.save(); ctx.translate(boss.x, boss.y);
            const flash = boss.hp < boss.maxHp * .5 && (frame % 12 < 6);
            const col = flash ? '#ff6600' : '#ff0033';
            ctx.shadowBlur = 30; ctx.shadowColor = col; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(90,0,30,.55)';
            ctx.beginPath();
            ctx.moveTo(0, 70); ctx.lineTo(50, 28); ctx.lineTo(72, -10); ctx.lineTo(55, -50); ctx.lineTo(24, -68); ctx.lineTo(0, -48); ctx.lineTo(-24, -68); ctx.lineTo(-55, -50); ctx.lineTo(-72, -10); ctx.lineTo(-50, 28);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            [-28, 0, 28].forEach(ox => { ctx.fillStyle = '#440010'; ctx.fillRect(ox - 5, 58, 10, 18); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(ox - 5, 58, 10, 18); });
            const ps = 1 + Math.sin(frame * .12) * .2; ctx.save(); ctx.scale(ps, ps);
            const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 22); cg.addColorStop(0, 'rgba(255,100,100,0.9)'); cg.addColorStop(0.5, flash ? 'rgba(255,40,0,0.6)' : 'rgba(200,0,60,0.5)'); cg.addColorStop(1, 'transparent');
            ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            const bw = 200, pct = Math.max(0, boss.hp / boss.maxHp);
            ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(-bw / 2, -110, bw, 14);
            ctx.fillStyle = pct > .5 ? '#ff0033' : '#ff6600'; ctx.fillRect(-bw / 2, -110, bw * pct, 14);
            ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.strokeRect(-bw / 2, -110, bw, 14);
            ctx.restore();
        };

        const drawFX = (ctx, w, h) => {
            ctx.fillStyle = 'rgba(0,0,0,.10)';
            for (let i = 0; i < h; i += 3) ctx.fillRect(0, i, w, 1.5);
            const vg = ctx.createRadialGradient(w / 2, h / 2, h * .28, w / 2, h / 2, h * .85);
            vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,15,.5)');
            ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        };

        // Initial spawn
        spawnWave(null, 1);
        raf = requestAnimationFrame(loop);

        return () => {
            ro.disconnect();
            window.removeEventListener('keydown', onKD);
            window.removeEventListener('keyup', onKU);
            canvas.removeEventListener('touchstart', onTS);
            canvas.removeEventListener('touchmove', onTM);
            canvas.removeEventListener('touchend', onTE);
            cancelAnimationFrame(raf);
        };
    }, [started]); // eslint-disable-line

    const startGame = useCallback(() => {
        setScore(0); setHp(100); setWave(1); setBossMode(false);
        setGameOver(false); setVictory(false); setCombo(0); setPuLabel(null);
        gs.current = {
            player: { x: window.innerWidth / 2, y: window.innerHeight - 160, vx: 0, vy: 0, w: 52, h: 52, hp: 100, maxHp: 100, wLv: 1, rot: 0, inv: 0, rapid: 0, doubleFire: 0, thrusterTrail: [] },
            bullets: [], eBullets: [], enemies: [], powerups: [], particles: [], stars: [],
            keys: {}, lastShot: 0, score: 0, combo: 0, comboTs: 0, shake: 0, frame: 0,
            wave: 1, boss: null, playing: true, over: false, win: false,
            formOscT: 0, formOffX: 0, formOffY: 0, waveSpawning: false,
        };
        setStarted(true);
    }, []);

    return (
        <div ref={wrapRef} className="fixed inset-0 z-[100] overflow-hidden" style={{ background: '#03020a', fontFamily: "'IBM Plex Mono', monospace" }}>
            <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />

            {/* ─── HUD ─── */}
            <div className="absolute inset-0 pointer-events-none z-10 select-none">

                {/* Top-left: score + shields + wave */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 w-52">
                    {/* Score */}
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold tracking-tight" style={{ color: '#f5d000', textShadow: '0 0 12px rgba(245,208,0,0.5)' }}>
                            {score.toLocaleString()}
                        </span>
                        <span className="text-[9px] font-bold tracking-[.25em] uppercase" style={{ color: '#5a5450' }}>PTS</span>
                    </div>

                    {/* HP gauge */}
                    <div>
                        <div className="flex justify-between mb-1">
                            <span className="text-[9px] font-bold tracking-[.2em] uppercase" style={{ color: '#8a8480' }}>SHIELDS</span>
                            <span className="text-[9px] font-bold" style={{ color: hp > 50 ? '#f5d000' : hp > 25 ? '#d4a800' : '#cc2244' }}>{Math.max(0, Math.round(hp))}%</span>
                        </div>
                        <div className="overflow-hidden" style={{ height: 6, background: '#1e1c19', border: '1px solid #3a3632', borderRadius: 2 }}>
                            <div
                                className="h-full transition-all duration-100"
                                style={{
                                    width: `${Math.max(0, hp)}%`,
                                    background: hp > 50
                                        ? 'linear-gradient(90deg,#d4a800,#f5d000)'
                                        : hp > 25
                                            ? 'linear-gradient(90deg,#a06000,#d4a800)'
                                            : 'linear-gradient(90deg,#cc0022,#ff2244)',
                                    boxShadow: hp > 50 ? '0 0 6px rgba(245,208,0,0.4)' : 'none',
                                }}
                            />
                        </div>
                    </div>

                    {/* Wave badge */}
                    <div className="flex gap-2 items-center">
                        <span
                            className="px-2 py-0.5 text-[9px] font-bold tracking-[.2em] uppercase"
                            style={{ background: '#1e1c19', border: '1px solid #3a3632', color: '#8a8480' }}
                        >
                            WAVE {wave}
                        </span>
                        {bossMode && (
                            <span
                                className="px-2 py-0.5 text-[9px] font-bold tracking-[.2em] uppercase animate-pulse"
                                style={{ background: 'rgba(180,0,30,0.2)', border: '1px solid rgba(220,0,40,0.5)', color: '#ff2244' }}
                            >
                                ⚠ BOSS
                            </span>
                        )}
                    </div>
                </div>

                {/* Top-right: hi-score + combo */}
                <div className="absolute top-4 right-14 flex flex-col items-end gap-1">
                    <div className="text-[9px] tracking-[.2em] uppercase" style={{ color: '#3a3632' }}>HI-SCORE</div>
                    <div className="text-sm font-bold" style={{ color: '#5a5450' }}>{Math.max(score, highScore).toLocaleString()}</div>
                    {combo >= 2 && (
                        <div
                            className="text-base font-black animate-pulse mt-1"
                            style={{ color: '#f5d000', textShadow: '0 0 12px rgba(245,208,0,0.6)' }}
                        >
                            ×{Math.min(combo, 6)} COMBO!
                        </div>
                    )}
                </div>

                {/* Power-up label */}
                {puLabel && (
                    <div className="absolute top-1/4 inset-x-0 flex justify-center">
                        <div
                            className="text-lg font-bold px-6 py-2 tracking-widest uppercase"
                            style={{
                                color: '#f5d000',
                                textShadow: '0 0 18px rgba(245,208,0,0.7)',
                                background: 'rgba(21,20,18,0.85)',
                                border: '1px solid #3a3632',
                            }}
                        >
                            {puLabel}
                        </div>
                    </div>
                )}

                {/* Bottom controls hint */}
                {started && (
                    <div className="absolute bottom-4 inset-x-0 flex justify-center">
                        <div className="text-[9px] tracking-widest uppercase" style={{ color: '#3a3632' }}>
                            WASD/ARROWS — MOVE &nbsp;·&nbsp; SPACE — FIRE &nbsp;·&nbsp; ESC — EXIT
                        </div>
                    </div>
                )}
            </div>

            {/* Exit button */}
            <button
                onClick={onClose}
                aria-label="Exit Game"
                className="absolute top-4 right-4 z-50 pointer-events-auto transition-all cursor-pointer flex items-center justify-center"
                style={{
                    width: 36, height: 36,
                    background: 'linear-gradient(145deg, #2e2b28, #1e1c19)',
                    border: '1px solid #3a3632',
                    color: '#8a8480',
                    boxShadow: '2px 3px 8px rgba(0,0,0,0.5)',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = '#f5d000'; e.currentTarget.style.borderColor = 'rgba(245,208,0,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#8a8480'; e.currentTarget.style.borderColor = '#3a3632'; }}
            >
                <X size={18} />
            </button>

            {/* Mobile D-pad */}
            {started && (
                <div className="md:hidden absolute bottom-0 inset-x-0 h-36 flex items-end justify-between px-8 pb-5 pointer-events-none">
                    <div
                        className="w-24 h-24 flex items-center justify-center pointer-events-auto"
                        style={{ touchAction: 'none', background: 'rgba(21,20,18,0.7)', border: '1px solid #3a3632', borderRadius: '50%' }}
                    >
                        <span className="text-[9px] tracking-[.2em] uppercase" style={{ color: '#3a3632' }}>MOVE</span>
                    </div>
                    <div
                        className="flex items-center justify-center pointer-events-auto active:scale-95 transition-transform"
                        style={{
                            width: 68, height: 68, touchAction: 'none',
                            background: 'linear-gradient(145deg, #f8da22, #d4a800)',
                            border: '1px solid #a88600',
                            borderRadius: '50%',
                            boxShadow: '0 0 16px rgba(245,208,0,0.3)',
                        }}
                    >
                        <span className="font-black text-sm" style={{ color: '#0e0c08' }}>FIRE</span>
                    </div>
                </div>
            )}

            {/* ─── Splash / Game Over / Victory menu ─── */}
            {(!started || gameOver) && (
                <div
                    className="absolute inset-0 z-20 flex items-center justify-center"
                    style={{ background: 'radial-gradient(ellipse at center, rgba(30,28,25,0.95) 0%, rgba(14,13,10,0.99) 100%)' }}
                >
                    {/* Braun top stripe */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #f5d000, #d4a800 60%, transparent)' }} />

                    <div className="text-center px-8 max-w-md w-full" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

                        {/* Overline */}
                        <div className="flex items-center justify-center gap-3">
                            <span style={{ display: 'inline-block', width: 20, height: 3, background: '#f5d000', boxShadow: '0 0 6px rgba(245,208,0,0.4)', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8a8480' }}>
                                {victory ? 'MISSION COMPLETE' : 'ARCADE MODULE'}
                            </span>
                            <span style={{ display: 'inline-block', width: 20, height: 3, background: '#f5d000', boxShadow: '0 0 6px rgba(245,208,0,0.4)', flexShrink: 0 }} />
                        </div>

                        {/* Main title */}
                        <div>
                            <h1
                                className="font-black leading-none"
                                style={{
                                    fontSize: 'clamp(3rem, 11vw, 5rem)',
                                    letterSpacing: '-0.04em',
                                    color: '#e8e4dc',
                                    textShadow: 'none',
                                }}
                            >
                                {victory ? 'VICTORY' : gameOver ? 'GAME OVER' : 'NEON\nASSAULT'}
                            </h1>
                            {/* Yellow rule */}
                            <div style={{ height: 3, width: 48, background: 'linear-gradient(90deg, #f5d000, #d4a800)', margin: '12px auto 0', boxShadow: '0 0 10px rgba(245,208,0,0.4)' }} />
                        </div>

                        {/* Score (game over only) */}
                        {gameOver && (
                            <div style={{ padding: '12px 0', borderTop: '1px solid #3a3632', borderBottom: '1px solid #3a3632' }}>
                                <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#5a5450', marginBottom: 8 }}>Final Score</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#f5d000', letterSpacing: '-0.04em' }}>{score.toLocaleString()}</div>
                                {score > 0 && score >= highScore && (
                                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.15em', color: '#d4a800', marginTop: 6 }}>★ PERSONAL BEST</div>
                                )}
                            </div>
                        )}

                        {/* Controls hint (splash only) */}
                        {!gameOver && (
                            <div style={{ fontSize: '0.6875rem', fontWeight: 500, letterSpacing: '0.1em', color: '#5a5450', lineHeight: 1.8 }}>
                                <div>WASD / ARROWS — Move · SPACE — Fire · ESC — Exit</div>
                                <div style={{ color: 'rgba(212,168,0,0.55)', marginTop: 4 }}>Collect drops: {Object.values(PU_ICON).join(' ')}</div>
                            </div>
                        )}

                        {/* CTA button */}
                        <button
                            onClick={startGame}
                            className="transition-all hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                            style={{
                                padding: '14px 48px',
                                fontFamily: "'IBM Plex Mono', monospace",
                                fontSize: '0.8125rem',
                                fontWeight: 700,
                                letterSpacing: '0.14em',
                                textTransform: 'uppercase',
                                color: '#0e0c08',
                                background: 'linear-gradient(155deg, #f8da22 0%, #d4a800 100%)',
                                border: '1px solid #a88600',
                                borderRadius: 0,
                                boxShadow: '4px 5px 16px rgba(0,0,0,0.6), 0 0 20px rgba(245,208,0,0.2), inset 0 1px 0 rgba(255,248,160,0.3)',
                                alignSelf: 'center',
                            }}
                        >
                            {victory ? 'PLAY AGAIN' : gameOver ? 'RETRY' : 'LAUNCH'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SpaceShooter;
