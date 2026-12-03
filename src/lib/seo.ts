import { ENV } from '@/config/env';
import { DEFAULT_DESCRIPTION, OG_IMAGE_PATH, PUBLIC_PAGES } from '@/content/publicPages';
import { ldScriptBody, organizationLd, websiteLd, type JsonLd } from '@/content/structuredData';

// Keeps the <head> tags in step with the page: title, description, canonical
// link, Open Graph / Twitter tags, robots and structured data. Public pages
// get their own title and description (content/publicPages.ts); signed-in
// app pages are "noindex" — they need an account and change per person.
//
// The canonical host is VITE_SITE_URL, else the live site (ENV.SITE_URL).

const siteUrl = () => ENV.SITE_URL.replace(/\/+$/, '');

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

// One page-specific JSON-LD block (tagged data-juvi-ld), replaced on each
// page and removed where a page has none. The site-wide app block in
// index.html is untouched.
export function setJsonLd(data: JsonLd | JsonLd[] | null) {
  document.head.querySelectorAll('script[data-juvi-ld]').forEach((el) => el.remove());
  if (!data) return;
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.setAttribute('data-juvi-ld', '');
  el.textContent = ldScriptBody(data);
  document.head.appendChild(el);
}

export function applyPageMeta({
  title,
  description,
  path,
  noindex,
  image,
  jsonLd = null,
}: {
  title: string;
  description?: string;
  path: string;
  noindex?: boolean;
  image?: string | null;
  jsonLd?: JsonLd | JsonLd[] | null;
}) {
  const site = siteUrl();
  const url = `${site}${path === '/' ? '/' : path.replace(/\/+$/, '')}`;
  const desc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, ' ').trim().slice(0, 300);
  const img = image && /^https?:/i.test(image) ? image : `${site}${OG_IMAGE_PATH}`;
  document.title = title;
  setMeta('name', 'description', desc);
  setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  setCanonical(url);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', img);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', desc);
  setMeta('name', 'twitter:image', img);
  setJsonLd(noindex ? null : jsonLd);
}

// For the public pages: their listed title/description, by path. Home also
// carries the Organization and WebSite structured data.
export function applyPublicPageMeta(path: string, fallbackTitle: string) {
  const clean = path.replace(/\/+$/, '') || '/';
  const page = PUBLIC_PAGES.find((p) => p.path === clean);
  const site = siteUrl();
  applyPageMeta({
    title: page?.title ?? fallbackTitle,
    description: page?.description,
    path: clean,
    jsonLd: clean === '/' ? [organizationLd(site), websiteLd(site)] : null,
  });
}
