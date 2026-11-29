import { ENV } from '@/config/env';
import { DEFAULT_DESCRIPTION, OG_IMAGE_PATH, PUBLIC_PAGES } from '@/content/publicPages';

// Keeps the <head> tags in step with the page: title, description, canonical
// link, Open Graph / Twitter tags and robots. Public pages get their own
// title and description (content/publicPages.ts); signed-in app pages are
// "noindex" — they need an account and change per person.
//
// The canonical host is VITE_SITE_URL (e.g. the custom domain once there is
// one); without it, the address the site was opened on.

const siteUrl = () => (ENV.SITE_URL || window.location.origin).replace(/\/+$/, '');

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

export function applyPageMeta({ title, description, path, noindex }: { title: string; description?: string; path: string; noindex?: boolean }) {
  const site = siteUrl();
  const url = `${site}${path === '/' ? '/' : path.replace(/\/+$/, '')}`;
  const desc = description || DEFAULT_DESCRIPTION;
  document.title = title;
  setMeta('name', 'description', desc);
  setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  setCanonical(url);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', `${site}${OG_IMAGE_PATH}`);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', desc);
  setMeta('name', 'twitter:image', `${site}${OG_IMAGE_PATH}`);
}

// For the public pages: their listed title/description, by path.
export function applyPublicPageMeta(path: string, fallbackTitle: string) {
  const clean = path.replace(/\/+$/, '') || '/';
  const page = PUBLIC_PAGES.find((p) => p.path === clean);
  applyPageMeta({ title: page?.title ?? fallbackTitle, description: page?.description, path: clean });
}
