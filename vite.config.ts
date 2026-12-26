import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { devApi } from './scripts/vite-api-plugin.js';

export default defineConfig({
  plugins: [react(), devApi()],
  base: '/',
  css: {
    postcss: './postcss.config.js',
  },
});
