import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves project sites from /<repo>/ — override with BASE_PATH=/ for a root domain.
export default defineConfig(({ command, isPreview }) => ({
  base:
    command === 'build' || isPreview
      ? process.env.BASE_PATH || '/shopp2p/'
      : '/',
  plugins: [react()],
  server: { port: 5173, host: true },
}));
