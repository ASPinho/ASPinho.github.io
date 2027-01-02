/// <reference types="vitest/config" />
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    build: {
        // Keep CRA's output folder so the deploy workflow and gh-pages script stay the same.
        outDir: 'build',
        // Exordium has its own page, which the phone can install as a separate app.
        rollupOptions: {input: ['index.html', 'exordium.html']},
    },
    server: {
        port: 3000,
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/test-setup.ts'],
    },
});
