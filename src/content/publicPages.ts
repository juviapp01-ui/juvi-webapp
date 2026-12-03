// The public (signed-out) pages: one list used for each page's title and
// description tags at runtime, by the build-time prerender
// (scripts/prerender.mjs) and by sitemap.xml / robots.txt
// (scripts/generate-sitemap.mjs). Plain data with no app imports, so build
// scripts can read it. Signed-in app pages are not listed and are noindex.

// The live site. VITE_SITE_URL overrides it (e.g. a preview deployment).
export const DEFAULT_SITE_URL = 'https://juvi.annalia.beauty';

export interface PublicPage {
  path: string;
  title: string;
  description: string;
  priority: number; // sitemap hint, 0–1
  // Rendered to HTML at build time (needs no data, or data fetched then).
  prerender: boolean;
}

export const PUBLIC_PAGES: PublicPage[] = [
  {
    path: '/',
    title: 'Book Home Beauty Artists in North-East India | JUVI',
    description:
      'Book top makeup and beauty artists across North-East India — bridal, party, hair, nails and skin, at home or in the studio. Dimapur, Kohima, Guwahati, Shillong, Imphal.',
    priority: 1,
    prerender: true,
  },
  {
    path: '/beauty-artists',
    title: 'Book Home Beauty Artists | JUVI',
    description: 'Browse makeup and beauty artists on JUVI — see their services, prices and portfolios, and book at home or in their studio.',
    priority: 0.9,
    prerender: true,
  },
  {
    path: '/learn',
    title: 'Makeup Courses by Annalia | JUVI',
    description: 'Learn professional makeup with Annalia — bridal, contouring, skin prep and more, with video lessons you can take at your own pace on JUVI.',
    priority: 0.8,
    prerender: true,
  },
  {
    path: '/services',
    title: 'Beauty Services at Home or in the Studio | JUVI',
    description: 'Bridal and party makeup, hair styling, nails, skin and grooming — browse what JUVI artists offer and book at home or in the studio.',
    priority: 0.9,
    prerender: true,
  },
  {
    path: '/for-artists',
    title: 'Join JUVI as a Makeup & Beauty Artist | JUVI',
    description: 'Join JUVI as a makeup or beauty artist: get bookings from clients near you, manage your schedule and get paid to your bank or UPI.',
    priority: 0.8,
    prerender: true,
  },
  {
    path: '/about',
    title: 'About Us | JUVI',
    description: 'JUVI connects clients across North-East India with verified makeup and beauty artists — and helps artists grow their business.',
    priority: 0.6,
    prerender: true,
  },
  {
    path: '/contact',
    title: 'Contact Us | JUVI',
    description: 'Get in touch with the JUVI team for help with bookings, payments, refunds or joining as an artist.',
    priority: 0.6,
    prerender: true,
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions | JUVI',
    description: 'Answers to common questions about booking artists on JUVI, payments, cancellations, refunds and becoming a JUVI artist.',
    priority: 0.6,
    prerender: true,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | JUVI',
    description: 'How JUVI collects, uses and protects your personal information.',
    priority: 0.3,
    prerender: true,
  },
  {
    path: '/terms',
    title: 'Terms of Service | JUVI',
    description: 'The terms that apply when you use JUVI to book or offer beauty services.',
    priority: 0.3,
    prerender: true,
  },
  {
    path: '/refund-policy',
    title: 'Cancellation & Refund Policy | JUVI',
    description: 'JUVI’s cancellation and refund policy for bookings and advance payments.',
    priority: 0.3,
    prerender: true,
  },
];

// Public detail pages (one per artist / course). Rendered by JavaScript
// in the browser; listed in the sitemap from the public API at build time.
export const ARTIST_PAGE_PREFIX = '/beauty-artists/';
export const COURSE_PAGE_PREFIX = '/learn/';

export const DEFAULT_DESCRIPTION = PUBLIC_PAGES[0].description;
export const OG_IMAGE_PATH = '/assets/images/og-juvi.jpg';

// Signed-in areas search engines shouldn't crawl (robots.txt). The public
// artist and course pages live under /beauty-artists and /learn, which none
// of these match.
export const PRIVATE_PATH_PREFIXES = [
  '/home', '/explore', '/reels', '/chat', '/profile', '/book', '/bookings', '/partner', '/settings',
  '/notifications', '/payment', '/setup', '/verify', '/login', '/rewards', '/referral', '/courses', '/search',
  '/artist', '/artists', '/city', '/trend-decode', '/help', '/legal', '/app$',
];
