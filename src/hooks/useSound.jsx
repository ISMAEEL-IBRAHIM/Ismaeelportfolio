import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';

/* ─────────────────────────────────────────────────────────
   BRAUN SOUND ENGINE
   All sounds are synthesised — warm, analogue, mechanical.
   Inspired by Braun physical appliances: toggle switches,
   rotary knobs, bakelite key presses, and precision dial clicks.
───────────────────────────────────────────────────────── */

function createSound(ctx, type, opts = {}) {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(opts.volume ?? 0.15, now);
    master.connect(ctx.destination);

    switch (type) {

        /* ── CLICK: Warm bakelite button press ── */
        case 'click': {
            // Thump body (low sine slam)
            const body = ctx.createOscillator();
            const bodyEnv = ctx.createGain();
            body.connect(bodyEnv); bodyEnv.connect(master);
            body.type = 'sine';
            body.frequency.setValueAtTime(180, now);
            body.frequency.exponentialRampToValueAtTime(60, now + 0.045);
            bodyEnv.gain.setValueAtTime(0.5, now);
            bodyEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            body.start(now); body.stop(now + 0.06);

            // Snap transient (short noise burst)
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.012), ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.003));
            }
            const snap = ctx.createBufferSource();
            const snapFilt = ctx.createBiquadFilter();
            snapFilt.type = 'highpass'; snapFilt.frequency.value = 1200;
            snap.buffer = buf;
            snap.connect(snapFilt); snapFilt.connect(master);
            snap.start(now);
            break;
        }

        /* ── SWITCH: Heavy Braun toggle / rocker switch ── */
        case 'switch': {
            // Mechanical downstroke
            const down = ctx.createOscillator();
            const downEnv = ctx.createGain();
            down.connect(downEnv); downEnv.connect(master);
            down.type = 'sine';
            down.frequency.setValueAtTime(280, now);
            down.frequency.exponentialRampToValueAtTime(90, now + 0.07);
            downEnv.gain.setValueAtTime(0.55, now);
            downEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            down.start(now); down.stop(now + 0.1);

            // Spring settle (higher softer ding slightly after)
            const settle = ctx.createOscillator();
            const settleEnv = ctx.createGain();
            settle.connect(settleEnv); settleEnv.connect(master);
            settle.type = 'sine';
            settle.frequency.setValueAtTime(420, now + 0.05);
            settle.frequency.exponentialRampToValueAtTime(200, now + 0.14);
            settleEnv.gain.setValueAtTime(0.001, now + 0.05);
            settleEnv.gain.linearRampToValueAtTime(0.18, now + 0.07);
            settleEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            settle.start(now + 0.05); settle.stop(now + 0.19);
            break;
        }

        /* ── TYPE: Soft precision key (like a Braun calculator) ── */
        case 'type': {
            // Very quiet, short thud with filtered noise (no click — warm muted keys)
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.025), ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.005));
            }
            const src = ctx.createBufferSource();
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass'; lp.frequency.value = 900;
            src.buffer = buf;
            src.connect(lp); lp.connect(master);
            master.gain.setValueAtTime(0.08, now);
            src.start(now);

            // Tiny resonant body
            const osc = ctx.createOscillator();
            const env = ctx.createGain();
            osc.connect(env); env.connect(master);
            osc.type = 'sine';
            osc.frequency.value = 260;
            env.gain.setValueAtTime(0.08, now);
            env.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            osc.start(now); osc.stop(now + 0.035);
            break;
        }

        /* ── SUCCESS: Warm two-tone Braun chime (like a finished cycle) ── */
        case 'success': {
            // Two warm sine tones — a perfect fifth, like a quality appliance signal
            const pairs = [
                { freq: 523.25, t: now, dur: 0.35 },
                { freq: 659.25, t: now + 0.06, dur: 0.35 },
                { freq: 783.99, t: now + 0.18, dur: 0.5 },
            ];
            pairs.forEach(({ freq, t, dur }) => {
                const osc = ctx.createOscillator();
                const env = ctx.createGain();
                osc.connect(env); env.connect(master);
                osc.type = 'sine';
                osc.frequency.value = freq;
                master.gain.setValueAtTime(0.12, t);
                env.gain.setValueAtTime(0.001, t);
                env.gain.linearRampToValueAtTime(0.28, t + 0.025);
                env.gain.setValueAtTime(0.28, t + dur - 0.08);
                env.gain.exponentialRampToValueAtTime(0.001, t + dur);
                osc.start(t); osc.stop(t + dur + 0.01);
            });
            break;
        }

        /* ── ERROR: Dull, clipped low buzz — like an analogue fault signal ── */
        case 'error': {
            const osc = ctx.createOscillator();
            const env = ctx.createGain();
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass'; lp.frequency.value = 300;
            osc.connect(lp); lp.connect(env); env.connect(master);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, now);
            master.gain.setValueAtTime(0.2, now);
            env.gain.setValueAtTime(0.4, now);
            env.gain.setValueAtTime(0.4, now + 0.12);
            env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.start(now); osc.stop(now + 0.24);
            break;
        }

        /* ── WHOOSH: Analogue tape-head sweep / reel motor ── */
        case 'whoosh': {
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.22), ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.6;
            }
            const src = ctx.createBufferSource();
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(1200, now);
            bp.frequency.exponentialRampToValueAtTime(180, now + 0.2);
            bp.Q.value = 0.8;
            const env = ctx.createGain();
            env.gain.setValueAtTime(0.001, now);
            env.gain.linearRampToValueAtTime(0.5, now + 0.04);
            env.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            src.buffer = buf;
            src.connect(bp); bp.connect(env); env.connect(master);
            master.gain.setValueAtTime(0.12, now);
            src.start(now); src.stop(now + 0.22);
            break;
        }

        /* ── POWER ON: Warm hum ramp-up, like a Braun T3 powering on ── */
        case 'powerOn': {
            // Rising filtered noise (transformer hum starting up)
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.7), ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
            const src = ctx.createBufferSource();
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(80, now);
            lp.frequency.exponentialRampToValueAtTime(340, now + 0.5);
            const env = ctx.createGain();
            env.gain.setValueAtTime(0.001, now);
            env.gain.linearRampToValueAtTime(0.18, now + 0.3);
            env.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
            src.buffer = buf;
            src.connect(lp); lp.connect(env); env.connect(master);
            master.gain.setValueAtTime(0.12, now);
            src.start(now); src.stop(now + 0.72);

            // Subtle sine fundamental (50Hz hum)
            const hum = ctx.createOscillator();
            const humEnv = ctx.createGain();
            hum.connect(humEnv); humEnv.connect(master);
            hum.type = 'sine';
            hum.frequency.value = 50;
            humEnv.gain.setValueAtTime(0.001, now + 0.1);
            humEnv.gain.linearRampToValueAtTime(0.07, now + 0.35);
            humEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
            hum.start(now + 0.1); hum.stop(now + 0.7);
            break;
        }

        /* ── KONAMI: Classic 8-bit but with warm sine waves ── */
        case 'konami': {
            const melody = [392, 392, 523, 659, 523, 659, 880];
            const durs = [0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.4];
            let t = now;
            melody.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const env = ctx.createGain();
                osc.connect(env); env.connect(master);
                osc.type = 'triangle'; // warmer than square
                osc.frequency.value = freq;
                master.gain.setValueAtTime(0.13, t);
                env.gain.setValueAtTime(0.001, t);
                env.gain.linearRampToValueAtTime(0.38, t + 0.02);
                env.gain.setValueAtTime(0.38, t + durs[i] - 0.02);
                env.gain.exponentialRampToValueAtTime(0.001, t + durs[i]);
                osc.start(t); osc.stop(t + durs[i] + 0.01);
                t += durs[i] + 0.015;
            });
            break;
        }

        /* ── MILESTONE: Single warm bell tone — like a Braun timer ding ── */
        case 'milestone': {
            const freq = opts.freq ?? 880;
            // Sine fundamental + light 2nd harmonic = bell-like
            [freq, freq * 2.76].forEach((f, i) => {
                const osc = ctx.createOscillator();
                const env = ctx.createGain();
                osc.connect(env); env.connect(master);
                osc.type = 'sine';
                osc.frequency.value = f;
                master.gain.setValueAtTime(i === 0 ? 0.1 : 0.05, now);
                env.gain.setValueAtTime(0.001, now);
                env.gain.linearRampToValueAtTime(i === 0 ? 0.35 : 0.15, now + 0.015);
                env.gain.exponentialRampToValueAtTime(0.001, now + (i === 0 ? 0.9 : 0.55));
                osc.start(now); osc.stop(now + 1.0);
            });
            break;
        }

        default:
            break;
    }
}

/* ─────────────────────────────────────────────
   Context
───────────────────────────────────────────── */
export const SoundContext = createContext(null);

export function SoundProvider({ children }) {
    const ctxRef = useRef(null);
    const [muted, setMuted] = useState(false);
    const mutedRef = useRef(false);

    const getCtx = useCallback(() => {
        if (!ctxRef.current) {
            ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (ctxRef.current.state === 'suspended') {
            ctxRef.current.resume();
        }
        return ctxRef.current;
    }, []);

    const play = useCallback((soundId, opts = {}) => {
        if (mutedRef.current) return;
        try {
            const ctx = getCtx();
            createSound(ctx, soundId, opts);
        } catch (e) {
            // Silently fail — audio is non-critical
        }
    }, [getCtx]);

    const toggleMute = useCallback(() => {
        const next = !mutedRef.current;
        mutedRef.current = next;
        setMuted(next);
    }, []);

    useEffect(() => { mutedRef.current = muted; }, [muted]);

    return (
        <SoundContext.Provider value={{ play, muted, toggleMute }}>
            {children}
        </SoundContext.Provider>
    );
}

export function useSound() {
    const ctx = useContext(SoundContext);
    if (!ctx) throw new Error('useSound must be used within SoundProvider');
    return ctx;
}
