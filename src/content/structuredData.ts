// Schema.org structured data (JSON-LD) for the public pages. Plain functions
// with no app imports, shared by the browser (lib/seo.ts) and the build-time
// prerender. Only facts we actually have — never invented ratings or reviews.

const ORG_NAME = 'JUVI';
const LOGO_PATH = '/icons/icon-512.png';
const SAME_AS = ['https://apps.apple.com/app/juvi/id6787046486', 'https://play.google.com/store/apps/details?id=com.juvi.app'];

export type JsonLd = Record<string, unknown>;

export const organizationLd = (site: string): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site}/#organization`,
  name: ORG_NAME,
  url: `${site}/`,
  logo: `${site}${LOGO_PATH}`,
  sameAs: SAME_AS,
});

export const websiteLd = (site: string): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site}/#website`,
  name: ORG_NAME,
  url: `${site}/`,
  inLanguage: 'en-IN',
  publisher: { '@id': `${site}/#organization` },
});

export interface CourseFacts {
  id: string;
  title: string;
  description?: string | null;
  price?: number | null;
  thumbnailUrl?: string | null;
}

export const courseLd = (site: string, c: CourseFacts): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: c.title,
  description: (c.description || c.title).slice(0, 500),
  url: `${site}/learn/${c.id}`,
  ...(c.thumbnailUrl ? { image: c.thumbnailUrl } : {}),
  provider: { '@type': 'Organization', name: ORG_NAME, url: `${site}/` },
  inLanguage: 'en-IN',
  ...(typeof c.price === 'number'
    ? { offers: { '@type': 'Offer', category: c.price > 0 ? 'Paid' : 'Free', price: c.price, priceCurrency: 'INR', url: `${site}/learn/${c.id}` } }
    : {}),
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'Self-paced' },
});

export interface ArtistFacts {
  id: string;
  name: string;
  title?: string | null;
  bio?: string | null;
  city?: string | null;
  photoUrl?: string | null;
  services?: { name: string; price?: number | null; description?: string | null }[];
}

// A Person with the services they offer (name and price from their own
// listing). No rating: the profile's reviews are JUVI's own, not eligible.
export const artistLd = (site: string, a: ArtistFacts): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: a.name,
  url: `${site}/beauty-artists/${a.id}`,
  ...(a.title ? { jobTitle: a.title } : { jobTitle: 'Makeup artist' }),
  ...(a.bio ? { description: a.bio.slice(0, 500) } : {}),
  ...(a.photoUrl ? { image: a.photoUrl } : {}),
  ...(a.city ? { address: { '@type': 'PostalAddress', addressLocality: a.city, addressCountry: 'IN' } } : {}),
  ...(a.services?.length
    ? {
        makesOffer: a.services.slice(0, 20).map((s) => ({
          '@type': 'Offer',
          ...(typeof s.price === 'number' ? { price: s.price, priceCurrency: 'INR' } : {}),
          itemOffered: { '@type': 'Service', name: s.name, ...(s.description ? { description: s.description.slice(0, 300) } : {}) },
        })),
      }
    : {}),
});

// The JSON for a <script type="application/ld+json">: escaped so a "<" in
// someone's bio can never close the script tag early.
export const ldScriptBody = (data: JsonLd | JsonLd[]) => JSON.stringify(data).replace(/</g, '\\u003c');
