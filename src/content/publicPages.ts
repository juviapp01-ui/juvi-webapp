// The public (signed-out) pages: one list used for each page's title and
// description tags at runtime and for sitemap.xml at build time
// (vite.config.ts). Plain data with no app imports, so the build can read it.
// Signed-in app pages are not listed and are marked noindex.

export interface PublicPage {
  path: string;
  title: string;
  description: string;
  priority: number; // sitemap hint, 0–1
}

export const PUBLIC_PAGES: PublicPage[] = [
  {
    path: '/',
    title: 'JUVI — Luxury Beauty on Demand',
    description:
      'Book top makeup and beauty artists across North-East India — bridal, party, hair, nails and skin, at home or in the studio. Dimapur, Kohima, Guwahati, Shillong, Imphal.',
    priority: 1,
  },
  {
    path: '/services',
    title: 'Services — JUVI',
    description: 'Bridal and party makeup, hair styling, nails, skin and grooming — browse what JUVI artists offer and book at home or in the studio.',
    priority: 0.9,
  },
  {
    path: '/for-artists',
    title: 'For artists — JUVI',
    description: 'Join JUVI as a makeup or beauty artist: get bookings from clients near you, manage your schedule and get paid to your bank or UPI.',
    priority: 0.8,
  },
  {
    path: '/about',
    title: 'About — JUVI',
    description: 'JUVI connects clients across North-East India with verified makeup and beauty artists — and helps artists grow their business.',
    priority: 0.6,
  },
  {
    path: '/contact',
    title: 'Contact — JUVI',
    description: 'Get in touch with the JUVI team for help with bookings, payments, refunds or joining as an artist.',
    priority: 0.6,
  },
  {
    path: '/faq',
    title: 'FAQ — JUVI',
    description: 'Answers to common questions about booking artists on JUVI, payments, cancellations, refunds and becoming a JUVI artist.',
    priority: 0.6,
  },
  {
    path: '/privacy',
    title: 'Privacy policy — JUVI',
    description: 'How JUVI collects, uses and protects your personal information.',
    priority: 0.3,
  },
  {
    path: '/terms',
    title: 'Terms of service — JUVI',
    description: 'The terms that apply when you use JUVI to book or offer beauty services.',
    priority: 0.3,
  },
  {
    path: '/refund-policy',
    title: 'Cancellation & refunds — JUVI',
    description: 'JUVI’s cancellation and refund policy for bookings and advance payments.',
    priority: 0.3,
  },
];

export const DEFAULT_DESCRIPTION = PUBLIC_PAGES[0].description;
export const OG_IMAGE_PATH = '/assets/images/og-juvi.jpg';

// Signed-in areas search engines shouldn't crawl (robots.txt).
export const PRIVATE_PATH_PREFIXES = [
  '/home', '/explore', '/reels', '/chat', '/profile', '/book', '/bookings', '/partner', '/settings',
  '/notifications', '/payment', '/setup', '/verify', '/login', '/rewards', '/referral', '/courses', '/search',
  '/artist', '/artists', '/city', '/trend-decode', '/help', '/legal', '/app$',
];
