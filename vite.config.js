import { defineConfig } from 'vite';

// base './' keeps the built site working from any folder or sub-path (and from a static file host).
export default defineConfig({
  base: './',
  server: { port: 5173 },
  build: { target: 'es2020', sourcemap: true },
});
