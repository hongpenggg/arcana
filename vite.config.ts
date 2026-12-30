import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { devApi } from './scripts/vite-api-plugin.js';
import { vercelHeaders } from './scripts/vite-headers-plugin.js';

export default defineConfig({
  plugins: [react(), devApi(), vercelHeaders()],
  base: '/',
  css: {
    postcss: './postcss.config.js',
  },
});
