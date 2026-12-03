import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { DEFAULT_SITE_URL } from './src/content/publicPages';

// The site's public address for canonical links and share previews in
// index.html: VITE_SITE_URL, else the live site. (robots.txt and sitemap.xml
// are written before the build by scripts/generate-sitemap.mjs.)
function siteUrl(mode: string): string {
  const env = loadEnv(mode, process.cwd(), '');
  return ((env.VITE_SITE_URL || '').trim() || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

// Fills __SITE_URL__ in index.html.
function siteUrlInHtml(mode: string): Plugin {
  const site = siteUrl(mode);
  return {
    name: 'juvi-site-url',
    transformIndexHtml: (html) => html.replace(/__SITE_URL__/g, site),
  };
}

export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [react(), siteUrlInHtml(mode)],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: { port: 5173 },
  // React Native's __DEV__, for code shared with the app.
  define: { __DEV__: JSON.stringify(mode !== 'production') },
  build: isSsrBuild
    ? {} // the build-time prerender bundle (scripts/prerender.mjs)
    : {
        // Lets the prerender link each page's own stylesheet.
        manifest: true,
        rollupOptions: {
          output: {
            // Libraries that rarely change get their own files, so a site
            // update doesn't make visitors download React again.
            manualChunks: {
              react: ['react', 'react-dom', 'react-router-dom'],
              data: ['@tanstack/react-query', 'axios', 'zustand', 'dayjs'],
            },
          },
        },
      },
}));
