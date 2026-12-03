import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import LandingPage from '@/screens/landing/LandingPage';
import { AboutPage, ContactPage, FaqPage, ForArtistsPage, PrivacyPage, RefundPolicyPage, ServicesPage, TermsPage } from '@/screens/landing/MarketingPages';
import { PublicArtistsPage, PublicCoursesPage } from '@/screens/public/PublicCatalog';

// Build-time only (scripts/prerender.mjs, via `vite build --ssr`): renders
// the public pages to HTML so search engines and link previews see real
// content without running JavaScript. Imports only the public pages — not
// the app with its sign-in store — so nothing here needs a browser.
// In the browser, main.tsx renders the app over this HTML as usual.

const PAGES: Record<string, ComponentType> = {
  '/': LandingPage,
  '/beauty-artists': PublicArtistsPage,
  '/learn': PublicCoursesPage,
  '/services': ServicesPage,
  '/for-artists': ForArtistsPage,
  '/about': AboutPage,
  '/contact': ContactPage,
  '/faq': FaqPage,
  '/privacy': PrivacyPage,
  '/terms': TermsPage,
  '/refund-policy': RefundPolicyPage,
};

export function render(path: string): string | null {
  const Page = PAGES[path];
  if (!Page) return null;
  return renderToString(
    <StaticRouter location={path}>
      <Page />
    </StaticRouter>
  );
}

export { PUBLIC_PAGES, DEFAULT_SITE_URL, OG_IMAGE_PATH } from '@/content/publicPages';
export { organizationLd, websiteLd, ldScriptBody } from '@/content/structuredData';
export { fetchPublicArtists, fetchPublicCourses, setPrerenderData } from '@/lib/publicApi';
export { ENV } from '@/config/env';
