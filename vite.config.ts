/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // One stylesheet keeps pre-rendered markup styled before any lazy chunk loads.
    cssCodeSplit: false,
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/unit/setup.ts'],
    include: ['tests/unit/**/*.test.tsx', 'tests/unit/**/*.test.ts'],
    // Tests that type into the atlas or forms re-render a lot in jsdom; 5 s is too tight on a busy machine.
    testTimeout: 15_000,
  },
});
