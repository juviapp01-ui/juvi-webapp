import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { PRIVATE_PATH_PREFIXES, PUBLIC_PAGES } from './src/content/publicPages';

// The site's public address for canonical links, share previews, robots.txt
// and sitemap.xml: VITE_SITE_URL, else Vercel's production domain (set by
// Vercel during its builds), else none — then links stay relative and the
// sitemap is skipped (a sitemap needs absolute URLs).
function siteUrl(mode: string): string {
  const env = loadEnv(mode, process.cwd(), '');
  const explicit = (env.VITE_SITE_URL || '').trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  return vercel ? `https://${vercel.replace(/\/+$/, '')}` : '';
}

function robotsTxt(site: string) {
  const lines = ['User-agent: *', 'Allow: /', ...PRIVATE_PATH_PREFIXES.map((p) => `Disallow: ${p}`)];
  if (site) lines.push('', `Sitemap: ${site}/sitemap.xml`);
  return lines.join('\n') + '\n';
}

function sitemapXml(site: string) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_PAGES.map(
    (p) =>
      `  <url>\n    <loc>${site}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Fills __SITE_URL__ in index.html and adds robots.txt + sitemap.xml to the
// build (and serves them from the dev server).
function publicSiteFiles(mode: string): Plugin {
  const site = siteUrl(mode);
  return {
    name: 'juvi-public-site-files',
    transformIndexHtml: (html) => html.replace(/__SITE_URL__/g, site),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/robots.txt') return res.setHeader('Content-Type', 'text/plain'), res.end(robotsTxt(site));
        if (req.url === '/sitemap.xml' && site) return res.setHeader('Content-Type', 'application/xml'), res.end(sitemapXml(site));
        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(site) });
      if (site) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(site) });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), publicSiteFiles(mode)],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: { port: 5173 },
  // React Native's __DEV__, for code shared with the app.
  define: { __DEV__: JSON.stringify(mode !== 'production') },
  // Libraries that rarely change get their own files, so a site update
  // doesn't make visitors download React again.
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          data: ['@tanstack/react-query', 'axios', 'zustand', 'dayjs'],
        },
      },
    },
  },
}));
