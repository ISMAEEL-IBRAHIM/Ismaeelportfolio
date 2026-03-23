import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

const inlineCss = () => {
    return {
        name: 'inline-css',
        closeBundle() {
            const distDir = path.resolve(__dirname, 'dist');
            const htmlPath = path.join(distDir, 'index.html');

            if (!fs.existsSync(htmlPath)) return;

            let html = fs.readFileSync(htmlPath, 'utf-8');
            const linkRegex = /<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g;

            let match;
            while ((match = linkRegex.exec(html)) !== null) {
                const cssHref = match[1];
                if (cssHref.includes('index') && cssHref.endsWith('.css')) {
                    const relativePath = cssHref.startsWith('/') ? cssHref.slice(1) : cssHref;
                    const cssPath = path.join(distDir, relativePath);

                    if (fs.existsSync(cssPath)) {
                        const cssContent = fs.readFileSync(cssPath, 'utf-8');
                        const styleTag = `<style>${cssContent}</style>`;
                        html = html.replace(match[0], styleTag);
                        console.log(`Inlined CSS: ${relativePath}`);
                    }
                }
            }
            fs.writeFileSync(htmlPath, html);
        }
    }
}

import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
    base: '/Ismaeelportfolio/',
    plugins: [react(), inlineCss()],

    build: {
        target: 'esnext',
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
                passes: 2,
            },
            format: { comments: false },
        },
        chunkSizeWarningLimit: 600,
        rollupOptions: {
            treeshake: {
                moduleSideEffects: false,
                propertyReadSideEffects: false,
            },
            output: {
                manualChunks: {
                    // React core — loads first, cached forever
                    'vendor-react': ['react', 'react-dom'],
                    // Animation — large, split away from main logic
                    'vendor-motion': ['framer-motion'],
                    // Icon set — tree-shaken but still sizeable
                    'vendor-icons': ['lucide-react'],
                    // PDF export — only needed on demand
                    'vendor-pdf': ['jspdf'],
                },
            },
        },
    },
})
