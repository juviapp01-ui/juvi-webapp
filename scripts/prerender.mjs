// Post-build: renders the public pages to real HTML (SEO, link previews).
//
// Input:  dist/ (the normal client build) and .prerender/entry.js (the same
//         public pages built for Node by `vite build --ssr`).
// Output: dist/index.html          — Home, prerendered
//         dist/<page>/index.html   — each public page, prerendered
//         dist/spa.html            — the untouched app shell, which vercel.json
//                                    serves for every other path (app pages,
//                                    artist/course detail pages, 404s)
//
// Each page gets its own title, description, canonical, share tags and
// structured data in <head>, and its stylesheet. /beauty-artists and /learn
// are rendered with data from the public API; if that can't be reached they
// are left to the browser (shell copy). Any failure falls back to the shell
// for that page — this script never fails the build.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const ssrEntry = resolve(root, '.prerender/entry.js');
const log = (...a) => console.log('[prerender]', ...a);

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Replaces the content="…" / href="…" of the first tag matching `find`.
function setTag(html, find, attr, value) {
  // A space in `find` matches any whitespace: tags may span several lines.
  const pattern = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  const re = new RegExp(`(<${pattern}[^>]*?\\s${attr}=")[^"]*(")`, 'i');
  return re.test(html) ? html.replace(re, `$1${escAttr(value)}$2`) : html;
}

// Stylesheets the lazy-loaded public pages need (the home page's are already
// linked by index.html).
function lazyCss() {
  const manifestPath = resolve(dist, '.vite/manifest.json');
  if (!existsSync(manifestPath)) return [];
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const css = new Set();
  const walk = (key, seen = new Set()) => {
    const entry = manifest[key];
    if (!entry || seen.has(key)) return;
    seen.add(key);
    (entry.css || []).forEach((c) => css.add(`/${c}`));
    (entry.imports || []).forEach((k) => walk(k, seen));
  };
  walk('src/screens/landing/MarketingPages.tsx');
  walk('src/screens/public/PublicCatalog.tsx');
  return [...css];
}

function pageHtml(template, { site, page, body, css, jsonLd, data, ssr }) {
  const url = `${site}${page.path === '/' ? '/' : page.path}`;
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escText(page.title)}</title>`);
  html = setTag(html, 'meta name="description"', 'content', page.description);
  html = setTag(html, 'meta name="robots"', 'content', 'index, follow');
  html = setTag(html, 'link rel="canonical"', 'href', url);
  html = setTag(html, 'meta property="og:url"', 'content', url);
  html = setTag(html, 'meta property="og:title"', 'content', page.title);
  html = setTag(html, 'meta property="og:description"', 'content', page.description);
  html = setTag(html, 'meta name="twitter:title"', 'content', page.title);
  html = setTag(html, 'meta name="twitter:description"', 'content', page.description);
  const head = [
    ...css.map((href) => `<link rel="stylesheet" crossorigin href="${href}">`),
    ...(jsonLd ? [`<script type="application/ld+json" data-juvi-ld>${ssr.ldScriptBody(jsonLd)}</script>`] : []),
    ...(data ? [`<script id="juvi-public-data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
  if (head) html = html.replace('</head>', `    ${head}\n  </head>`);
  return html.replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>`);
}

function outFile(path) {
  if (path === '/') return resolve(dist, 'index.html');
  const dir = resolve(dist, `.${path}`);
  mkdirSync(dir, { recursive: true });
  return resolve(dir, 'index.html');
}

async function main() {
  const templatePath = resolve(dist, 'index.html');
  if (!existsSync(templatePath)) throw new Error('dist/index.html missing — run vite build first');
  const template = readFileSync(templatePath, 'utf8');
  // The plain app shell, for every path that isn't prerendered. Without a
  // canonical or og:url: those name the home page, and would tell search
  // engines every app or detail page is the home page before JavaScript sets
  // the right ones (lib/seo.ts).
  writeFileSync(
    resolve(dist, 'spa.html'),
    template.replace(/\s*<link\s+rel="canonical"[^>]*>/i, '').replace(/\s*<meta\s+property="og:url"[^>]*>/i, '')
  );

  const ssr = await import(pathToFileURL(ssrEntry).href);
  const site = (ssr.ENV.SITE_URL || ssr.DEFAULT_SITE_URL).replace(/\/+$/, '');
  // Lazy pages' stylesheets, minus the ones index.html already links.
  const css = lazyCss().filter((href) => !template.includes(`href="${href}"`));

  // List data for /beauty-artists and /learn (null = render in the browser).
  const tryLoad = async (name, fn) => {
    if (!ssr.ENV.API_URL) return null;
    try {
      const v = await fn();
      log(`${name}: ${v.length} from the API`);
      return v;
    } catch (e) {
      log(`${name}: API unreachable (${e?.message ?? e}) — left to the browser`);
      return null;
    }
  };
  const [artists, courses] = await Promise.all([tryLoad('artists', () => ssr.fetchPublicArtists()), tryLoad('courses', () => ssr.fetchPublicCourses())]);
  const dataFor = { '/beauty-artists': artists ? { artists } : null, '/learn': courses ? { courses } : null };

  let done = 0;
  for (const page of ssr.PUBLIC_PAGES.filter((p) => p.prerender)) {
    const target = outFile(page.path);
    try {
      const needsData = page.path in dataFor;
      const data = needsData ? dataFor[page.path] : null;
      if (needsData && !data) {
        if (page.path !== '/') copyFileSync(resolve(dist, 'spa.html'), target);
        continue;
      }
      if (data) Object.entries(data).forEach(([k, v]) => ssr.setPrerenderData(k, v));
      const body = ssr.render(page.path);
      if (!body) throw new Error('no renderer for this path');
      const jsonLd = page.path === '/' ? [ssr.organizationLd(site), ssr.websiteLd(site)] : null;
      writeFileSync(target, pageHtml(template, { site, page, body, css: page.path === '/' ? [] : css, jsonLd, data, ssr }));
      done += 1;
    } catch (e) {
      log(`${page.path}: render failed (${e?.message ?? e}) — serving the app shell instead`);
      if (page.path !== '/') copyFileSync(resolve(dist, 'spa.html'), target);
    }
  }
  log(`prerendered ${done} page(s) for ${site}`);
}

main()
  .catch((e) => console.warn('[prerender] skipped:', e?.message ?? e))
  .finally(() => {
    // Build-only files: the Node bundle and Vite's manifest aren't part of the site.
    rmSync(resolve(root, '.prerender'), { recursive: true, force: true });
    rmSync(resolve(dist, '.vite'), { recursive: true, force: true });
    // spa.html must exist for vercel.json even if everything above failed.
    if (existsSync(resolve(dist, 'index.html')) && !existsSync(resolve(dist, 'spa.html'))) copyFileSync(resolve(dist, 'index.html'), resolve(dist, 'spa.html'));
  });
