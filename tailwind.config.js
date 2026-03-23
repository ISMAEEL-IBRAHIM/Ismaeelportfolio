/** @type {import('tailwindcss').Config} */
export default {
    future: {
        hoverOnlyWhenSupported: true,
    },
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Dark Braun / Dieter Rams — dark anthracite + signal yellow
                braun: {
                    bg: '#151412', // Near-black charcoal — dark Braun product body
                    surface: '#1e1c19', // Slightly lighter — secondary panels
                    raised: '#272420', // Cards, elevated elements
                    border: '#3a3632', // Subtle border
                    ink: '#e8e4dc', // Warm off-white text — like cream-coloured labels
                    muted: '#8a8480', // Secondary/muted text
                    dim: '#4a4642', // Placeholder, disabled
                    yellow: '#f5d000', // Braun signal yellow — the only bright accent
                    amber: '#d4a800', // Darker gold for pressed states
                    white: '#f2efe8', // Off-white for maximum contrast elements
                },
            },
            fontFamily: {
                sans: ['"Inter"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
                body: ['"Inter"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
                display: ['"Inter"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
                mono: ['"IBM Plex Mono"', '"Courier New"', 'monospace'],
            },
            animation: {
                'fade-in': 'braunIn 0.5s ease forwards',
                'slide-down': 'slideDown 0.35s ease forwards',
                'gauge-fill': 'gaugeFill 1.2s ease forwards',
            },
            keyframes: {
                braunIn: {
                    from: { opacity: '0', transform: 'translateY(10px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                slideDown: {
                    from: { transform: 'translateY(-100%)' },
                    to: { transform: 'translateY(0)' },
                },
            },
        },
    },
    plugins: [],
}
