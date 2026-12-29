import { defineConfig } from 'vite';

// Keep development and preview servers local-only by default.
// If you explicitly need a physical phone on your LAN, expose the server only
// after installing a patched Vite version and understanding the security implications.

const localHost = '127.0.0.1';

const generateSourceMaps =
  process.env.GENERATE_SOURCEMAPS === '1';

export default defineConfig({
  // Preserve support for static hosting from a subfolder.
  base: process.env.GITHUB_ACTIONS === 'true'
  ? (
      process.env.GITHUB_REPOSITORY?.split('/')[1] ===
      `${process.env.GITHUB_REPOSITORY?.split('/')[0]}.github.io`
        ? '/'
        : `/${process.env.GITHUB_REPOSITORY?.split('/')[1]}/`
    )
  : './',

  server: {
    host: localHost,
    port: 5173,
    strictPort: true,
  },

  preview: {
    host: localHost,
    port: 4173,
    strictPort: true,
  },

  build: {
    target: 'es2020',

    // Production source maps stay disabled by default.
    // Enable temporarily when debugging a production build.
    sourcemap: generateSourceMaps,
  },
});