import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  IoArrowForward,
  IoCalendarOutline,
  IoCashOutline,
  IoCheckmarkCircle,
  IoChatbubbleOutline,
  IoEyeOutline,
  IoHeartOutline,
  IoIdCardOutline,
  IoLocationOutline,
  IoMailOutline,
  IoPersonAddOutline,
  IoPhonePortraitOutline,
  IoRocketOutline,
  IoShieldCheckmarkOutline,
  IoStorefrontOutline,
  IoTrendingUpOutline,
} from 'react-icons/io5';
import { CANCELLATION_POLICY, HOME_CATEGORY_CARDS, SUBSCRIPTION_TIERS } from '@/config/constants';
import { LAST_UPDATED, PRIVACY_SECTIONS, TERMS_SECTIONS, type Section } from '@/content/legal';
import {
  ARTIST_FEATURES,
  AtAGlance,
  CITIES,
  Contact,
  External,
  FAQ,
  Faq,
  FinalCta,
  HowItWorks,
  IMG,
  MarketingLayout,
  MeetAnnalia,
  Reveal,
  SectionHead,
  SHOP,
  SUPPORT_EMAIL,
  type FaqItem,
} from './LandingPage';
import './pages.css';

// Public pages that share the landing page's header, footer and style.
// Copy sticks to what the product does (README, constants, legal text).

// ─── Shared page header ─────────────────────────────────────────────────────
export function PageHero({
  eyebrow,
  title,
  sub,
  image,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  image?: string;
  actions?: ReactNode;
}) {
  return (
    <section className="lp-page-hero">
      {image && <img className="lp-page-hero-img" src={image} alt="" aria-hidden {...{ fetchpriority: 'high' }} />}
      <span className="lp-page-hero-scrim" aria-hidden />
      <div className="lp-container lp-page-hero-inner">
        <nav className="lp-crumbs lp-in" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{eyebrow}</span>
        </nav>
        <h1 className="lp-page-title lp-in" style={{ animationDelay: '80ms' }}>
          {title}
        </h1>
        {sub && (
          <p className="lp-page-sub lp-in" style={{ animationDelay: '160ms' }}>
            {sub}
          </p>
        )}
        {actions && (
          <div className="lp-hero-ctas lp-in" style={{ animationDelay: '240ms' }}>
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}

const BookButtons = () => (
  <>
    <Link to="/login" className="lp-btn lp-btn-pink">
      Book an artist <IoArrowForward aria-hidden />
    </Link>
    <a href="/app" className="lp-btn lp-btn-white">
      <IoPhonePortraitOutline aria-hidden /> Download the app
    </a>
  </>
);

// ─── Services ───────────────────────────────────────────────────────────────
const SERVICE_COPY: Record<string, string> = {
  'Indian Bridal Makeup': 'Your full wedding-day look, built to last through the rituals, the photos and the reception.',
  'Bridal Makeup': 'Soft, modern bridal looks for white weddings, engagements and receptions.',
  'Groom Services': 'Grooming, skin prep and a camera-ready finish for the groom.',
  'Party Makeup': 'Glam for parties, festivals and nights out — from a soft glow to full drama.',
  'Editorial & Photoshoots': 'Camera-ready makeup for shoots, portfolios, campaigns and content.',
  'Hair Styling': 'Updos, curls, braids and blow-dries to finish any look.',
  'Nail Services': 'Manicures and nail art, at home or in the studio.',
  'Skin & Facials': 'Facials and skin prep for a fresh, glowing base.',
};

export function ServicesPage() {
  return (
    <MarketingLayout title="Services — JUVI">
      <PageHero
        eyebrow="Services"
        title={
          <>
            Every look, <mark>one tap away.</mark>
          </>
        }
        sub="Eight specialities, booked with real portfolios, live time slots and a clear price — at home or in the artist’s studio."
        image={IMG.bridal}
        actions={<BookButtons />}
      />
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-svc-grid">
            {HOME_CATEGORY_CARDS.map((c, i) => (
              <Reveal key={c.title} delay={(i % 4) * 60} className="lp-svc-card">
                <Link to="/login" className="lp-svc-link" aria-label={`Book ${c.title}`}>
                  <span className="lp-svc-img">
                    <img src={c.image} alt="" loading="lazy" />
                  </span>
                  <span className="lp-svc-body">
                    <strong>{c.title}</strong>
                    <span>{SERVICE_COPY[c.title]}</span>
                    <span className="lp-svc-cta">
                      Book now <IoArrowForward aria-hidden />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="lp-page-note">Exact services and prices are set by each artist — you’ll see them on the artist’s profile before you book.</p>
        </div>
      </section>
      <HowItWorks />
      <Faq items={FAQ.slice(0, 4)} />
      <FinalCta />
    </MarketingLayout>
  );
}

// ─── For artists ────────────────────────────────────────────────────────────
const JOIN_STEPS = [
  { icon: IoPhonePortraitOutline, title: 'Sign in', body: 'Sign in to JUVI with your phone number.' },
  { icon: IoPersonAddOutline, title: 'Apply', body: 'Open the artist area and start your application. You can track its status there.' },
  {
    icon: IoIdCardOutline,
    title: 'Set up your profile',
    body: 'Four short steps: your profile, your services, your portfolio and your studio — plus identity verification.',
  },
  { icon: IoRocketOutline, title: 'Go live', body: 'Once approved, start receiving bookings, posting reels and getting paid.' },
];

const PLAN_NAMES: Record<string, string> = { free: 'Free', pro: 'Pro', elite: 'Elite' };

const ARTIST_FAQ: FaqItem[] = [
  { q: 'Who can apply?', a: 'Makeup and beauty professionals offering any of JUVI’s service categories — bridal, party, editorial, hair, nails, skin and grooming.' },
  { q: 'Does it cost anything to join?', a: 'No. There’s a Free plan. Pro and Elite add more visibility and tools; you can upgrade from your account at any time.' },
  { q: 'How do I get paid?', a: 'Your earnings show in the Earnings tab, where you can withdraw to your bank account or UPI and see your payout history.' },
  { q: 'Can I choose my own hours?', a: 'Yes. Set your working hours, block time off, or pause new bookings from Availability.' },
  { q: 'How do I confirm a booking happened?', a: 'Each appointment has a start code and a finish code from the client, so both sides know the service took place.' },
];

export function ForArtistsPage() {
  return (
    <MarketingLayout title="For artists — JUVI">
      <PageHero
        eyebrow="For artists"
        title={
          <>
            Grow your beauty business <mark>with JUVI.</mark>
          </>
        }
        sub="Get found by clients across North-East India, fill your calendar, and run bookings, earnings and your portfolio from one app."
        image={IMG.editorial}
        actions={
          <>
            <Link to="/partner" className="lp-btn lp-btn-pink">
              Apply as an artist <IoArrowForward aria-hidden />
            </Link>
            <a href="/app" className="lp-btn lp-btn-white">
              <IoPhonePortraitOutline aria-hidden /> Get the app
            </a>
          </>
        }
      />

      <section className="lp-section">
        <div className="lp-container">
          <SectionHead
            eyebrow="Why join"
            title={
              <>
                Everything you need, <em>in one place.</em>
              </>
            }
          />
          <div className="lp-why-grid">
            {[
              { icon: IoEyeOutline, title: 'Get discovered', body: 'A profile with your portfolio, services, reviews and reels — so clients see your work before they book.' },
              { icon: IoCalendarOutline, title: 'Fill your calendar', body: 'Clients book from your live availability. Accept or decline new requests from your schedule.' },
              { icon: IoCashOutline, title: 'Get paid', body: 'Track earnings and withdraw to your bank account or UPI.' },
              { icon: IoTrendingUpOutline, title: 'Keep growing', body: 'Reviews, analytics and courses with Annalia to sharpen your craft and your business.' },
            ].map((w, i) => (
              <Reveal key={w.title} delay={i * 70} className="lp-why-card">
                <span className="lp-step-icon">
                  <w.icon aria-hidden />
                </span>
                <h3>{w.title}</h3>
                <p>{w.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section lp-how">
        <div className="lp-container">
          <SectionHead
            eyebrow="How joining works"
            title={
              <>
                Four steps <em>to your first booking.</em>
              </>
            }
          />
          <ol className="lp-steps">
            {JOIN_STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="lp-step">
                <span className="lp-step-num">0{i + 1}</span>
                <span className="lp-step-icon">
                  <s.icon aria-hidden />
                </span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-container">
          <SectionHead
            eyebrow="Your tools"
            title={
              <>
                Run your business <em>from your phone.</em>
              </>
            }
          />
          <div className="lp-feature-grid lp-feature-grid-3">
            {ARTIST_FEATURES.map((f, i) => (
              <Reveal key={f.label} delay={i * 50} className="lp-feature">
                <f.icon aria-hidden />
                <span>{f.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section lp-plans-section">
        <div className="lp-container">
          <SectionHead
            center
            eyebrow="Plans"
            title={
              <>
                Start free. <em>Upgrade when you’re ready.</em>
              </>
            }
            sub="Current prices for Pro and Elite are shown in the app when you upgrade."
          />
          <div className="lp-plans">
            {SUBSCRIPTION_TIERS.map((t, i) => (
              <Reveal key={t.tier} delay={i * 80} className={`lp-plan ${t.tier === 'pro' ? 'is-featured' : ''}`}>
                {t.tier === 'pro' && <span className="lp-plan-tag">Most popular</span>}
                <h3>{PLAN_NAMES[t.tier] ?? t.tier}</h3>
                <p className="lp-plan-price">{t.price === 0 ? 'Free' : 'Paid plan'}</p>
                <ul>
                  <li>
                    <IoCheckmarkCircle aria-hidden /> Up to {t.portfolio} portfolio photos
                  </li>
                  {t.perks.map((p) => (
                    <li key={p}>
                      <IoCheckmarkCircle aria-hidden /> {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <div className="lp-hero-ctas lp-center lp-plans-cta">
            <Link to="/partner" className="lp-btn lp-btn-pink">
              Apply as an artist <IoArrowForward aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <Faq items={ARTIST_FAQ} id="artist-faq" eyebrow="Artist FAQ" />
    </MarketingLayout>
  );
}

// ─── About ──────────────────────────────────────────────────────────────────
export function AboutPage() {
  const values = [
    { icon: IoLocationOutline, title: 'Local first', body: `Built for North-East India — ${CITIES.join(', ')} and growing.` },
    { icon: IoEyeOutline, title: 'See before you book', body: 'Real portfolios, reels and reviews from past clients on every artist.' },
    { icon: IoShieldCheckmarkOutline, title: 'Clear and fair', body: 'Prices before you pay, a published refund policy, and a team on chat.' },
    { icon: IoHeartOutline, title: 'Artists grow too', body: 'Tools, visibility and courses that help artists build their business.' },
  ];
  return (
    <MarketingLayout title="About — JUVI">
      <PageHero
        eyebrow="About"
        title={
          <>
            Beauty, <mark>booked beautifully.</mark>
          </>
        }
        sub="JUVI connects people with the North-East’s makeup and beauty artists — and gives those artists the tools to run their business."
        image={IMG.hero}
        actions={<BookButtons />}
      />
      <section className="lp-section">
        <div className="lp-container lp-about-grid">
          <Reveal>
            <p className="lp-eyebrow">Our story</p>
            <h2 className="lp-h2">
              Made in the North-East, <em>for the North-East.</em>
            </h2>
          </Reveal>
          <Reveal delay={80} className="lp-about-copy">
            <p>
              Finding the right makeup artist used to mean scrolling through Instagram, sending messages and waiting for
              replies. JUVI puts it all in one place: browse artists by service, watch their reels, read reviews, and book a
              time from their live availability — at home or in their studio.
            </p>
            <p>
              For artists, JUVI is a business in their pocket: a profile that shows off their work, a schedule that fills
              itself, earnings and payouts, and courses with Annalia Zhimomi to keep growing.
            </p>
          </Reveal>
        </div>
        <div className="lp-container">
          <div className="lp-why-grid">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 70} className="lp-why-card">
                <span className="lp-step-icon">
                  <v.icon aria-hidden />
                </span>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <AtAGlance />
      <div className="lp-gap" />
      <MeetAnnalia />
      <FinalCta />
    </MarketingLayout>
  );
}

// ─── Contact ────────────────────────────────────────────────────────────────
export function ContactPage() {
  const cards = [
    {
      icon: IoChatbubbleOutline,
      title: 'Customers',
      body: 'Help with a booking, a refund or your account.',
      action: (
        <a href={`mailto:${SUPPORT_EMAIL}`} className="lp-text-link">
          {SUPPORT_EMAIL}
        </a>
      ),
    },
    {
      icon: IoPersonAddOutline,
      title: 'Artists',
      body: 'Want to join JUVI or need help with your artist account?',
      action: (
        <Link to="/for-artists" className="lp-text-link">
          Artist info <IoArrowForward aria-hidden />
        </Link>
      ),
    },
    {
      icon: IoStorefrontOutline,
      title: 'Annalia Beauty orders',
      body: 'Questions about a product order are handled by the Annalia Beauty shop.',
      action: (
        <External href={`${SHOP}/pages/contact`} className="lp-text-link">
          Shop contact <IoArrowForward aria-hidden />
        </External>
      ),
    },
  ];
  return (
    <MarketingLayout title="Contact — JUVI">
      <PageHero
        eyebrow="Contact"
        title={
          <>
            We’re here <mark>to help.</mark>
          </>
        }
        sub="Booking help, artist partnerships, press or anything else — we read every message."
        image={IMG.party}
      />
      <section className="lp-section lp-section-tight">
        <div className="lp-container lp-contact-cards">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 70} className="lp-why-card">
              <span className="lp-step-icon">
                <c.icon aria-hidden />
              </span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              {c.action}
            </Reveal>
          ))}
        </div>
      </section>
      <Contact />
      <div className="lp-container lp-page-note lp-page-note-center">
        <IoMailOutline aria-hidden /> Looking for quick answers? Try the <Link to="/faq">FAQ</Link>.
      </div>
    </MarketingLayout>
  );
}

// ─── FAQ ────────────────────────────────────────────────────────────────────
export function FaqPage() {
  return (
    <MarketingLayout title="FAQ — JUVI">
      <PageHero
        eyebrow="FAQ"
        title={
          <>
            Questions? <mark>Answers.</mark>
          </>
        }
        sub="Everything about booking, cancelling and joining JUVI as an artist."
      />
      <Faq
        items={FAQ}
        eyebrow="For customers"
        title={
          <>
            Booking, <em>made simple.</em>
          </>
        }
      />
      <Faq
        items={ARTIST_FAQ}
        id="artist-faq"
        eyebrow="For artists"
        title={
          <>
            Joining <em>JUVI.</em>
          </>
        }
      />
    </MarketingLayout>
  );
}

// ─── Legal ──────────────────────────────────────────────────────────────────
const { fullRefundHours, partialRefundHours } = CANCELLATION_POLICY;
const REFUND_SECTIONS: Section[] = [
  {
    title: '1. Cancelling a booking',
    paragraphs: [
      `If you cancel more than ${fullRefundHours} hours before your appointment, you get a full refund of what you have paid.`,
      `If you cancel between ${partialRefundHours} and ${fullRefundHours} hours before, you get 50% back.`,
      `If you cancel less than ${partialRefundHours} hours before, the amount paid is not refunded.`,
    ],
  },
  {
    title: '2. Rescheduling',
    paragraphs: ['Instead of cancelling, you can move your appointment to another available slot from My Bookings in the app or on this website.'],
  },
  {
    title: '3. How refunds are made',
    paragraphs: [
      'When you cancel, the refund is requested automatically from your booking and processed through our payment partner. You can see the booking’s status in My Bookings.',
    ],
  },
  {
    title: '4. Questions',
    paragraphs: [`If something doesn’t look right, write to us at ${SUPPORT_EMAIL} with your booking details.`],
  },
];

function LegalPage({ title, label, intro, sections }: { title: string; label: string; intro?: string; sections: Section[] }) {
  return (
    <MarketingLayout title={`${label} — JUVI`}>
      <PageHero eyebrow={label} title={title} sub={`Last updated ${LAST_UPDATED}`} />
      <section className="lp-section lp-section-tight">
        <div className="lp-container lp-legal">
          <nav className="lp-legal-nav" aria-label="Legal pages">
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of service</Link>
            <Link to="/refund-policy">Cancellation & refunds</Link>
          </nav>
          <article className="lp-legal-body">
            {intro && <p className="lp-legal-intro">{intro}</p>}
            {sections.map((s) => (
              <section key={s.title}>
                <h2>{s.title}</h2>
                {s.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </section>
            ))}
            <p className="lp-legal-contact">
              Questions? <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
          </article>
        </div>
      </section>
    </MarketingLayout>
  );
}

export const PrivacyPage = () => <LegalPage title="Privacy policy" label="Privacy policy" sections={PRIVACY_SECTIONS} />;
export const TermsPage = () => <LegalPage title="Terms of service" label="Terms of service" sections={TERMS_SECTIONS} />;
export const RefundPolicyPage = () => (
  <LegalPage
    title="Cancellation & refunds"
    label="Cancellation & refunds"
    intro="A plain-language summary of how cancelling and refunds work. It sits alongside our Terms of service (Bookings & Payments)."
    sections={REFUND_SECTIONS}
  />
);
