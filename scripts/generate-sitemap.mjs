// Prebuild: writes public/sitemap.xml and public/robots.txt.
//
// sitemap.xml lists the static public pages (src/content/publicPages.ts) plus
// one page per artist (/beauty-artists/:id) and per course (/learn/:id) from
// the public API (VITE_API_URL). If the API can't be reached, it lists the
// static pages only — this script never fails the build.
//
// Run: node scripts/generate-sitemap.mjs   (npm runs it before `build`)

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { loadEnv } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TIMEOUT_MS = 10000;

const log = (...a) => console.log('[sitemap]', ...a);

// The page list is TypeScript; compile that one plain-data module on the fly.
async function loadPageList() {
  const out = await build({
    entryPoints: [resolve(root, 'src/content/publicPages.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  const code = out.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

async function getJson(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

async function artistIds(api) {
  const ids = [];
  for (let page = 1; page <= 10; page++) {
    const data = await getJson(`${api}/discovery?page=${page}&limit=50`);
    const items = data.artists || data.items || [];
    ids.push(...items.map((a) => String(a.id)));
    if (!items.length || ids.length >= (Number(data.total) || 0)) break;
  }
  return [...new Set(ids)];
}

async function courseIds(api) {
  const data = await getJson(`${api}/courses`);
  return (data.courses || data.items || []).map((c) => String(c.id));
}

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function main() {
  const env = { ...loadEnv('production', root, 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_'))) };
  const pages = await loadPageList();
  const site = (env.VITE_SITE_URL || pages.DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
  const api = (env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const urls = pages.PUBLIC_PAGES.map((p) => ({ loc: `${site}${p.path}`, priority: p.priority }));

  if (!api) {
    log('VITE_API_URL is not set — static pages only.');
  } else {
    const [artists, courses] = await Promise.allSettled([artistIds(api), courseIds(api)]);
    if (artists.status === 'fulfilled') {
      urls.push(...artists.value.map((id) => ({ loc: `${site}${pages.ARTIST_PAGE_PREFIX}${encodeURIComponent(id)}`, priority: 0.7 })));
      log(`${artists.value.length} artist pages`);
    } else log(`artists unavailable (${artists.reason?.message ?? artists.reason}) — skipped`);
    if (courses.status === 'fulfilled') {
      urls.push(...courses.value.map((id) => ({ loc: `${site}${pages.COURSE_PAGE_PREFIX}${encodeURIComponent(id)}`, priority: 0.6 })));
      log(`${courses.value.length} course pages`);
    } else log(`courses unavailable (${courses.reason?.message ?? courses.reason}) — skipped`);
  }

  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map((u) => `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${u.priority.toFixed(1)}</priority>\n  </url>`)
      .join('\n') +
    '\n</urlset>\n';

  const robots =
    ['User-agent: *', 'Allow: /', ...pages.PRIVATE_PATH_PREFIXES.map((p) => `Disallow: ${p}`), '', `Sitemap: ${site}/sitemap.xml`].join('\n') + '\n';

  mkdirSync(resolve(root, 'public'), { recursive: true });
  writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap);
  writeFileSync(resolve(root, 'public/robots.txt'), robots);
  log(`wrote public/sitemap.xml (${urls.length} URLs) and public/robots.txt for ${site}`);
}

main().catch((e) => {
  // Never fail the build over the sitemap: leave a static-only one if possible.
  console.warn('[sitemap] failed, continuing without a fresh sitemap:', e?.message ?? e);
});

