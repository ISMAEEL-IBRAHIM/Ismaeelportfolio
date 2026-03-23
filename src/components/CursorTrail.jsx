import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 60;

export default function CursorTrail() {
    const canvasRef = useRef(null);

    useEffect(() => {
        // Disable on touch devices
        if (window.matchMedia('(hover: none)').matches) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let W = window.innerWidth;
        let H = window.innerHeight;
        canvas.width = W;
        canvas.height = H;

        const particles = [];
        let mouse = { x: -200, y: -200 };

        class Particle {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.vx = (Math.random() - 0.5) * 1.2;
                this.vy = -(Math.random() * 2 + 0.5);
                this.alpha = 0.8;
                this.size = Math.random() * 3 + 1.5;
                this.hue = Math.random() > 0.7 ? 48 : 45; // yellow / gold
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.vy *= 0.96;
                this.vx *= 0.98;
                this.alpha -= 0.028;
                this.size *= 0.97;
            }
            draw() {
                if (this.alpha <= 0) return;
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = `hsl(${this.hue}, 95%, 58%)`;
                ctx.shadowBlur = 8;
                ctx.shadowColor = `hsla(${this.hue}, 100%, 65%, 0.7)`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        const onMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            // Spawn 2-3 particles per move
            const count = Math.floor(Math.random() * 2) + 1;
            for (let i = 0; i < count; i++) {
                if (particles.length < PARTICLE_COUNT) {
                    particles.push(new Particle(mouse.x, mouse.y));
                } else {
                    // Recycle oldest
                    const dead = particles.findIndex(p => p.alpha <= 0);
                    if (dead !== -1) {
                        particles[dead] = new Particle(mouse.x, mouse.y);
                    }
                }
            }
        };

        const onResize = () => {
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = W;
            canvas.height = H;
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('resize', onResize);

        let raf;
        const loop = () => {
            ctx.clearRect(0, 0, W, H);
            for (let i = particles.length - 1; i >= 0; i--) {
                particles[i].update();
                particles[i].draw();
                if (particles[i].alpha <= 0 && particles.length > PARTICLE_COUNT) {
                    particles.splice(i, 1);
                }
            }
            raf = requestAnimationFrame(loop);
        };
        loop();

        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('resize', onResize);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 9999,
            }}
            aria-hidden="true"
        />
    );
}
