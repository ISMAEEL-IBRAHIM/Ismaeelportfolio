import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BarChart2, AlertTriangle, Lightbulb, CheckCircle, RefreshCw, Download, FileText } from 'lucide-react';
import { useSound } from '../hooks/useSound.jsx';

/* ═══════════════════════════════════════════════
   Braun colour tokens (mirrors tailwind.config.js)
═══════════════════════════════════════════════ */
const B = {
    bg: '#151412',
    surface: '#1e1c19',
    raised: '#272420',
    border: '#3a3632',
    ink: '#e8e4dc',
    muted: '#8a8480',
    dim: '#4a4642',
    yellow: '#f5d000',
    amber: '#d4a800',
    white: '#f2efe8',
};

/* ═══════════════════════════════════════════════
   Slide data
═══════════════════════════════════════════════ */
const slides = [
    {
        id: '01',
        title: 'Reckoning with Jemima',
        subtitle: 'Can the Brand Be Remade for Good?',
        content: 'For over 130 years, "Aunt Jemima" was a beloved brand with roots in racial stereotypes. In 2020, social pressure forced a reckoning. This case explores how to transform a $350M brand while navigating history, equity, and corporate responsibility.',
        icon: AlertTriangle,
        tags: ['130+ Years History', '$350M Annual Sales', '32% Market Share'],
    },
    {
        id: '02',
        title: 'The Problem',
        subtitle: 'Brand Equity vs. Moral Liability',
        content: 'Quaker Oats faced a critical dilemma: disassociate from a racist past while preserving strong market performance. It wasn\'t just marketing; it was a crisis of brand equity, corporate ethics, and stakeholder conflict.',
        icon: BarChart2,
        tags: ['High Awareness', 'Uninformed Loyalty', 'Reputational Risk'],
    },
    {
        id: '03',
        title: 'Deep Dive Analysis',
        subtitle: 'Uninformed Loyalty & Strategic Inertia',
        content: 'Analysis revealed consumers bought out of habit, unaware of the history. Deep strategic inertia had prioritised short-term revenue over long-term risk — until the George Floyd protests accelerated accountability.',
        icon: Lightbulb,
        tags: ["Aaker's Model", 'PESTLE Factors', 'Stakeholder Map'],
    },
    {
        id: '04',
        title: 'The Alternatives',
        subtitle: 'Four Strategic Paths',
        content: 'A) Full Rebrand (Clean Break)\nB) Derive Brand ("Aunt J")\nC) Migrate to Quaker\nD) Discontinue Line',
        icon: RefreshCw,
        tags: ['Clean Break: High Cost, High Safety', 'Derive: Low Cost, High Risk', 'Discontinue: Maximum Ethics, Revenue Loss'],
    },
    {
        id: '05',
        title: 'The Strategy',
        subtitle: 'Option A: Full New Brand Creation',
        content: 'The only viable path to restore moral legitimacy and ensure long-term safety. It aligns with a $5M commitment to the Black community, turning a crisis into an opportunity for leadership.',
        icon: CheckCircle,
        tags: ['Moral Legitimacy', 'Brand Safety', 'Social Impact'],
    },
    {
        id: '06',
        title: 'Implementation',
        subtitle: '6-Phase Transformation',
        content: '1. Historical Acknowledgment\n2. Co-Creation with Black Community\n3. New Brand Development\n4. Product Transition\n5. Social Impact Integration\n6. Authentic Storytelling',
        icon: BarChart2,
        tags: ['Co-Creation', 'Transparency', 'Long-term Value'],
    },
];

/* ═══════════════════════════════════════════════
   PDF export — matches Braun design exactly
═══════════════════════════════════════════════ */
const generatePDF = async () => {
    const module = await import('jspdf');
    const jsPDF = module.jsPDF || module.default;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();   // 297
    const H = doc.internal.pageSize.getHeight();  // 210
    const margin = 18;
    const accent = [245, 208, 0];   // #f5d000 Braun yellow
    const accentD = [212, 168, 0];   // #d4a800 amber
    const ink = [232, 228, 220]; // #e8e4dc
    const muted = [138, 132, 128]; // #8a8480
    const border = [58, 54, 50];    // #3a3632
    const surface = [30, 28, 25];    // #1e1c19
    const raised = [39, 36, 32];    // #272420

    slides.forEach((slide, i) => {
        if (i > 0) doc.addPage();

        // ── Background ──────────────────────────────
        doc.setFillColor(21, 20, 18); // braun-bg
        doc.rect(0, 0, W, H, 'F');

        // ── Yellow top stripe (Braun indicator bar) ──
        doc.setFillColor(...accent);
        doc.rect(0, 0, W, 3, 'F');

        // ── Left column bar ──────────────────────────
        doc.setFillColor(...surface);
        doc.rect(0, 3, 52, H - 3, 'F');
        // Left bar border
        doc.setDrawColor(...border);
        doc.setLineWidth(0.4);
        doc.line(52, 3, 52, H);

        // ── Slide number — large monospaced in left column ──
        doc.setFont('courier', 'bold');
        doc.setFontSize(64);
        doc.setTextColor(...accentD);
        doc.text(slide.id, 10, 80);

        // ── Label below slide number ──
        doc.setFontSize(6);
        doc.setFont('courier', 'normal');
        doc.setTextColor(...muted);
        doc.text('SLIDE / TOTAL', 10, 88);
        doc.text(`${i + 1} / ${slides.length}`, 10, 93);

        // ── Dots grid (braun-grille) in left column ──
        doc.setFillColor(...border);
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 5; col++) {
                doc.circle(12 + col * 6, 115 + row * 6, 0.6, 'F');
            }
        }

        // ── Author block at bottom of left column ──
        doc.setFont('courier', 'normal');
        doc.setFontSize(6);
        doc.setTextColor(...muted);
        doc.text('ISMAEEL IBRAHIM', 10, H - 20);
        doc.text('Strategic Initiative', 10, H - 15);
        // Accent tick above author
        doc.setFillColor(...accent);
        doc.rect(10, H - 25, 14, 1.2, 'F');

        // ── Main content area ─────────────────────────
        const cx = 60; // content x start
        const cw = W - cx - margin; // content width

        // Header row
        doc.setFont('courier', 'bold');
        doc.setFontSize(6);
        doc.setTextColor(...muted);
        doc.text(`CASE STUDY  ·  ${slide.id}/${slides.length}`, cx, margin + 2);
        doc.setTextColor(...muted);
        doc.text('STATUS: DECLASSIFIED', W - margin - 36, margin + 2);
        // Header separator line
        doc.setDrawColor(...border);
        doc.setLineWidth(0.35);
        doc.line(cx, margin + 5, W - margin, margin + 5);

        // Title
        const titleY = margin + 22;
        doc.setFont('courier', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(...ink);
        const titleLines = doc.splitTextToSize(slide.title.toUpperCase(), cw);
        doc.text(titleLines, cx, titleY);

        // Yellow rule under title
        doc.setFillColor(...accent);
        doc.rect(cx, titleY + 4, 28, 1.2, 'F');

        // Subtitle
        const subtitleY = titleY + 14;
        doc.setFont('courier', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...accent);
        doc.text(`— ${slide.subtitle}`, cx, subtitleY);

        // Horizontal divider
        doc.setDrawColor(...border);
        doc.setLineWidth(0.35);
        doc.line(cx, subtitleY + 5, W - margin, subtitleY + 5);

        // Body text
        const bodyY = subtitleY + 13;
        doc.setFont('courier', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(200, 196, 190);
        const bodyLines = doc.splitTextToSize(slide.content, cw);
        doc.text(bodyLines, cx, bodyY);

        // ── Tags block ───────────────────────────────
        if (slide.tags?.length) {
            const tagsY = bodyY + bodyLines.length * 5.5 + 8;
            doc.setFont('courier', 'normal');
            doc.setFontSize(7.5);

            slide.tags.forEach((tag, ti) => {
                const tx = cx + ti * (cw / slide.tags.length);
                const tw = cw / slide.tags.length - 4;
                // Tag background
                doc.setFillColor(...raised);
                doc.rect(tx, tagsY, tw, 10, 'F');
                // Tag border
                doc.setDrawColor(...border);
                doc.setLineWidth(0.3);
                doc.rect(tx, tagsY, tw, 10);
                // Tag accent left edge
                doc.setFillColor(...accentD);
                doc.rect(tx, tagsY, 1.5, 10, 'F');
                // Tag text
                doc.setTextColor(...ink);
                const tagText = doc.splitTextToSize(tag, tw - 6);
                doc.text(tagText[0], tx + 5, tagsY + 6.5);
            });
        }

        // ── Footer rule ─────────────────────────────
        doc.setDrawColor(...border);
        doc.setLineWidth(0.35);
        doc.line(cx, H - 12, W - margin, H - 12);
        doc.setFont('courier', 'normal');
        doc.setFontSize(6);
        doc.setTextColor(...muted);
        doc.text('Reckoning with Jemima: Can the Brand Be Remade for Good?', cx, H - 7);
        doc.text('ISMAEEL IBRAHIM · STRATEGIC INITIATIVE', W - margin - 52, H - 7);
    });

    doc.save('Jemima_Strategy_Deck.pdf');
};

/* ═══════════════════════════════════════════════
   Component
═══════════════════════════════════════════════ */
const CaseStudyCarousel = () => {
    const [idx, setIdx] = useState(0);
    const { play } = useSound();

    const prev = () => { play('whoosh'); setIdx(i => (i - 1 + slides.length) % slides.length); };
    const next = () => { play('whoosh'); setIdx(i => (i + 1) % slides.length); };

    const slide = slides[idx];
    const Icon = slide.icon;

    return (
        <section
            id="case-study-carousel"
            className="py-24 border-t border-braun-border relative overflow-hidden"
            style={{ background: 'linear-gradient(170deg, #1a1815 0%, #151412 100%)' }}
        >
            {/* Subtle dot grid background */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(circle, #3a363240 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                    maskImage: 'radial-gradient(ellipse 80% 60% at 50% 50%, black 40%, transparent 100%)',
                }}
            />

            <div className="braun-container relative z-10">

                {/* ── Section header ── */}
                <motion.div
                    className="flex items-center gap-3 mb-14"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                >
                    <span className="braun-tick" />
                    <span className="braun-label">Featured Case Study</span>
                    <span className="braun-label ml-auto braun-num">05</span>
                </motion.div>

                {/* ── Download bar ── */}
                <motion.div
                    className="flex flex-wrap gap-3 mb-10"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    <a
                        href="/assets/Reckoning_With_Jemima.pdf"
                        download
                        onClick={() => play('click')}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 font-mono text-xs tracking-widest uppercase transition-all"
                        style={{
                            background: 'linear-gradient(145deg, #272420, #1e1c19)',
                            border: '1px solid #3a3632',
                            color: B.muted,
                            boxShadow: '2px 3px 8px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
                        }}
                        onMouseEnter={e => { play('switch'); e.currentTarget.style.color = B.yellow; e.currentTarget.style.borderColor = '#f5d00060'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = B.muted; e.currentTarget.style.borderColor = '#3a3632'; }}
                    >
                        <FileText size={13} />
                        Download Full Analysis
                    </a>
                    <button
                        onClick={() => { play('success'); generatePDF(); }}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 font-mono text-xs tracking-widest uppercase transition-all"
                        style={{
                            background: 'linear-gradient(145deg, #272420, #1e1c19)',
                            border: '1px solid #3a3632',
                            color: B.muted,
                            boxShadow: '2px 3px 8px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
                        }}
                        onMouseEnter={e => { play('switch'); e.currentTarget.style.color = B.yellow; e.currentTarget.style.borderColor = '#f5d00060'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = B.muted; e.currentTarget.style.borderColor = '#3a3632'; }}
                    >
                        <Download size={13} />
                        Export Slide Deck
                    </button>
                </motion.div>

                {/* ── Carousel card ── */}
                <motion.div
                    className="relative overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    style={{
                        background: 'linear-gradient(145deg, #272420, #1e1c19)',
                        border: '1px solid #3a3632',
                        boxShadow: '8px 10px 28px rgba(0,0,0,0.6), -2px -2px 8px rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.04)',
                    }}
                >
                    {/* Yellow indicator line at top */}
                    <div style={{ height: '3px', background: 'linear-gradient(90deg, #f5d000, #d4a800 60%, transparent)', boxShadow: '0 0 12px rgba(245,208,0,0.35)' }} />

                    {/* Card header bar */}
                    <div
                        className="flex items-center gap-3 px-6 py-3"
                        style={{ borderBottom: '1px solid #3a3632', background: 'linear-gradient(180deg, #2e2b28, #262320)' }}
                    >
                        <div className="braun-grille" style={{ width: '22px', height: '13px', borderRadius: '2px', flexShrink: 0 }} />
                        <span className="braun-label">Case Study — Reckoning with Jemima</span>
                        <span className="braun-num ml-auto">{String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
                    </div>

                    {/* Main slide area */}
                    <div className="flex" style={{ minHeight: 'clamp(300px, 45vw, 480px)' }}>

                        {/* Left: slide number column */}
                        <div
                            className="hidden md:flex flex-col items-center justify-between py-10 px-5 select-none"
                            style={{ width: 80, borderRight: '1px solid #3a3632', background: 'linear-gradient(180deg, #1e1c19, #191714)', flexShrink: 0 }}
                        >
                            <div
                                className="font-mono font-bold leading-none"
                                style={{ fontSize: 52, color: '#3a3632', writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '-0.05em' }}
                            >
                                {slide.id}
                            </div>
                            <Icon size={18} style={{ color: B.yellow, opacity: 0.7 }} />
                        </div>

                        {/* Right: content */}
                        <div className="flex-1 p-5 sm:p-8 md:p-12 relative">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: 18 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -18 }}
                                    transition={{ duration: 0.28 }}
                                    className="space-y-6"
                                >
                                    {/* Title */}
                                    <div>
                                        <h3
                                            className="font-bold mb-3 leading-tight"
                                            style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.4rem)', color: B.ink, letterSpacing: '-0.03em' }}
                                        >
                                            {slide.title}
                                        </h3>
                                        <div className="braun-rule" style={{ marginBottom: 0, width: 40 }} />
                                    </div>

                                    {/* Subtitle */}
                                    <p className="font-mono text-sm tracking-wide" style={{ color: B.yellow }}>
                                        — {slide.subtitle}
                                    </p>

                                    {/* Body */}
                                    <p
                                        className="leading-relaxed whitespace-pre-line"
                                        style={{ color: B.muted, fontSize: '0.95rem', fontWeight: 300, maxWidth: '54ch' }}
                                    >
                                        {slide.content}
                                    </p>

                                    {/* Tags */}
                                    {slide.tags && (
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {slide.tags.map((tag, ti) => (
                                                <span
                                                    key={ti}
                                                    className="font-mono text-[11px] px-3 py-1.5"
                                                    style={{
                                                        background: '#272420',
                                                        border: '1px solid #3a3632',
                                                        color: B.muted,
                                                        borderLeft: `3px solid ${B.amber}`,
                                                    }}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Progress bar + controls footer */}
                    <div style={{ borderTop: '1px solid #3a3632', background: 'linear-gradient(180deg, #222028, #1a1815)' }}>
                        {/* Progress */}
                        <div style={{ height: 2, background: '#3a3632' }}>
                            <motion.div
                                style={{ height: '100%', background: 'linear-gradient(90deg, #f5d000, #d4a800)', boxShadow: '0 0 8px rgba(245,208,0,0.4)' }}
                                animate={{ width: `${((idx + 1) / slides.length) * 100}%` }}
                                transition={{ duration: 0.3 }}
                            />
                        </div>

                        {/* Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4">
                            <div className="flex gap-2">
                                {slides.map((_, di) => (
                                    <button
                                        key={di}
                                        onClick={() => { play('click'); setIdx(di); }}
                                        style={{
                                            width: di === idx ? 20 : 6,
                                            height: 6,
                                            background: di === idx ? B.yellow : '#3a3632',
                                            transition: 'all 0.25s',
                                            border: 'none',
                                            cursor: 'pointer',
                                            borderRadius: 0,
                                        }}
                                        aria-label={`Go to slide ${di + 1}`}
                                    />
                                ))}
                            </div>

                            <div className="flex gap-2">
                                {[{ fn: prev, icon: ChevronLeft, label: 'Previous' }, { fn: next, icon: ChevronRight, label: 'Next' }].map(({ fn, icon: IC, label }) => (
                                    <button
                                        key={label}
                                        onClick={fn}
                                        aria-label={label}
                                        className="flex items-center justify-center transition-all"
                                        style={{
                                            width: 36, height: 36,
                                            background: 'linear-gradient(145deg, #2e2b28, #1e1c19)',
                                            border: '1px solid #3a3632',
                                            color: B.muted,
                                            boxShadow: '2px 3px 6px rgba(0,0,0,0.4)',
                                            cursor: 'pointer',
                                        }}
                                        onMouseEnter={e => { play('switch'); e.currentTarget.style.color = B.yellow; e.currentTarget.style.borderColor = '#f5d00060'; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = B.muted; e.currentTarget.style.borderColor = '#3a3632'; }}
                                    >
                                        <IC size={16} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default CaseStudyCarousel;
