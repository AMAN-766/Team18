import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/u': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        bypass(req) {
          if (req.url && req.url.endsWith('.pdf')) {
            return null;
          }
          if (req.headers.accept && req.headers.accept.includes('text/html')) {
            return '/index.html';
          }
          return null;
        },
      },
    },
  },
});
