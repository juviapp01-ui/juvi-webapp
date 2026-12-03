import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { applyPublicPageMeta } from '@/lib/seo';
import { Link, useLocation } from 'react-router-dom';
import {
  IoAdd,
  IoArrowBack,
  IoArrowForward,
  IoArrowUp,
  IoBagHandleOutline,
  IoCalendarOutline,
  IoCashOutline,
  IoChatbubbleOutline,
  IoChevronDown,
  IoClose,
  IoFilmOutline,
  IoFlaskOutline,
  IoGiftOutline,
  IoHandLeftOutline,
  IoHeartOutline,
  IoHomeOutline,
  IoImagesOutline,
  IoKeyOutline,
  IoLeafOutline,
  IoLocationOutline,
  IoLogoApple,
  IoLogoGooglePlaystore,
  IoMailOutline,
  IoMenu,
  IoNotificationsOutline,
  IoOpenOutline,
  IoPawOutline,
  IoPersonOutline,
  IoPhonePortraitOutline,
  IoPlayCircleOutline,
  IoRibbonOutline,
  IoSchoolOutline,
  IoSearchOutline,
  IoSend,
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoStatsChartOutline,
  IoTimeOutline,
  IoWalletOutline,
  IoWaterOutline,
} from 'react-icons/io5';
import { CANCELLATION_POLICY, HOME_CATEGORY_CARDS } from '@/config/constants';
import { ENV } from '@/config/env';
import './landing.css';

// Public landing page at "/" for signed-out visitors.
// Every claim is either something the product does (README "What's on the
// site") or published by the source it links to (annalia.beauty, press).
// No invented ratings, counts or testimonials.

// ─── Content ────────────────────────────────────────────────────────────────
const IMG = {
  hero: '/assets/images/mock/6.png',
  bridal: '/assets/images/categories/indian-bridal.jpg',
  annalia: '/assets/images/1000128638-removebg-preview.png',
  party: '/assets/images/categories/party-makeup.jpg',
  editorial: '/assets/images/categories/editorial.jpg',
};
const SUPPORT_EMAIL = 'support@juviapp.com';
const SHOP = 'https://annalia.beauty';
const ANNALIA_CLASS_URL = `${SHOP}/pages/annalia-zhimomi`;
const ANNALIA_ABOUT_URL = `${SHOP}/pages/about-us`;
const PRESS_URL =
  'https://www.easternmirrornagaland.com/nagalands-first-homegrown-beauty-brand-annalia-beauty-launches-two-products';
const CITIES = ['Dimapur', 'Kohima', 'Guwahati', 'Shillong', 'Imphal'];

const NAV = [
  { to: '/services', label: 'Services' },
  { to: '/beauty-artists', label: 'Artists' },
  { to: '/learn', label: 'Courses' },
  { to: '/for-artists', label: 'For artists' },
  { to: '/#shop', label: 'Shop' },
  { to: '/#app', label: 'App' },
  { to: '/about', label: 'About' },
];
const MENU = [...NAV, { to: '/faq', label: 'FAQ' }, { to: '/contact', label: 'Contact' }];

const STEPS = [
  { icon: IoSearchOutline, title: 'Discover', body: 'Browse artists by service, watch their reels and read reviews from past clients.' },
  { icon: IoCalendarOutline, title: 'Pick a time', body: "Choose a date and a slot from the artist's live availability — no back-and-forth." },
  { icon: IoHomeOutline, title: 'Home or studio', body: 'Have your artist come to you, or visit their studio. Add your address and notes.' },
  { icon: IoKeyOutline, title: 'Relax & glow', body: 'Pay an advance to confirm. A start and finish code keeps every appointment accountable.' },
];

// Collection photos are annalia.beauty's own, served from its Shopify CDN
// (from its public /collections.json). `width` asks Shopify for a resized copy.
const SHOPIFY = 'https://cdn.shopify.com/s/files/1/0796/1310/0353/collections';
const SHOP_FEATURED = [
  { name: 'Brushes & Kits', tag: 'Brushes — new in', path: '/collections/brushes-kits', image: `${SHOPIFY}/FullBrushKit2.jpg?v=1777972726&width=800`, alt: 'Annalia Beauty brush kit' },
  { name: 'Kohl Drama', tag: 'It’s eye-conic', path: '/collections/kajal', image: `${SHOPIFY}/WhatsAppImage2025-11-05at14.51.07.jpg?v=1777135189&width=800`, alt: 'Annalia Beauty Kohl Drama kajal' },
  { name: 'Eyelashes', tag: 'Eye lashes — new in', path: '/collections/eyelashes', image: `${SHOPIFY}/annaliabeauty_flirty_eyelashes-2.jpg?v=1778086722&width=800`, alt: 'Annalia Beauty eyelashes' },
  { name: 'Sponges', tag: 'Soft. Bouncy. Precision.', path: '/collections/sponges', image: `${SHOPIFY}/5-1.jpg?v=1779178532&width=800`, alt: 'Annalia Beauty Velvet Sponge' },
];
// Best sellers as listed on annalia.beauty's home page. Images are the
// products' own Shopify photos (filled in from the shop's public product feed).
const SHOPIFY_FILES = 'https://cdn.shopify.com/s/files/1/0796/1310/0353/files';
const bs = (handle: string, title: string, file: string) => ({ handle, title, image: `${SHOPIFY_FILES}/${file}&width=720` });
const BEST_SELLERS = [
  bs('after-dark-kohl-set', 'After-Dark Kohl Drama Set', 'WhatsApp_Image_2026-05-04_at_7.11.02_PM.jpg?v=1777969561'),
  bs('babydoll-lashes', 'Babydoll Eyelashes', 'WhatsAppImage2026-04-29at10.22.06PM.jpg?v=1777663679'),
  bs('blush-powder-brush', 'Blush Powder Brush #03', 'WhatsApp_Image_2026-05-06_at_12.49.32_PM_1.jpg?v=1778086195'),
  bs('annalia-beauty-pro-sculpt-contour-stick', 'Pro Sculpt', 'WhatsApp_Image_2026-04-25_at_5.32.32_PM.jpg?v=1777134162'),
  bs('instant-nose-job-duo', 'Instant Nose Job Duo', 'WhatsAppImage2026-05-02at12.00.33AM_1.jpg?v=1777665478'),
  bs('kohl-drama', 'Kohl Drama Rotating Pencil', 'WhatsApp_Image_2026-04-25_at_5.33.54_PM.jpg?v=1777134162'),
  bs('velvet-sponges', 'Velvet Sponge', 'WhatsApp_Image_2026-04-28_at_12.00.35_PM.jpg?v=1777428518'),
  bs('eye-brush-kit', 'Eye Brush Kit', 'WhatsAppImage2026-05-01at11.52.15PM_1.jpg?v=1777663917'),
  bs('face-brush-kit', 'Face Brush Kit', 'WhatsAppImage2026-05-01at11.55.03PM_2.jpg?v=1777664113'),
];
const SHOP_MORE = [
  { name: 'Pro Sculpt', path: '/collections/sculpt' },
  { name: 'Lash Glue', path: '/collections/lash-glue' },
  { name: 'Combo Offers', path: '/collections/combo-offer' },
  { name: 'New launches', path: '/collections/newly-launched' },
];
const SHOP_VALUES = [
  { icon: IoWaterOutline, label: 'Dermatologically tested' },
  { icon: IoHeartOutline, label: 'Cruelty free' },
  { icon: IoLeafOutline, label: '100% vegan' },
  { icon: IoFlaskOutline, label: 'Paraben free' },
  { icon: IoHandLeftOutline, label: 'Safe on skin' },
  { icon: IoPawOutline, label: 'Not tested on animals' },
];

const APP_FEATURES = [
  { icon: IoCalendarOutline, title: 'Book in a few taps', body: 'Live slots, saved addresses and a clear price breakdown.' },
  { icon: IoFilmOutline, title: 'Reels from artists', body: 'Swipe through real work before you choose.' },
  { icon: IoNotificationsOutline, title: 'Updates & chat', body: 'Booking alerts and live chat with the JUVI team.' },
  { icon: IoGiftOutline, title: 'Rewards & referrals', body: 'Earn JUVI Rewards and invite friends.' },
];

const ARTIST_FEATURES = [
  { icon: IoCalendarOutline, label: 'Schedule & bookings' },
  { icon: IoTimeOutline, label: 'Working hours & time off' },
  { icon: IoWalletOutline, label: 'Earnings & payouts' },
  { icon: IoImagesOutline, label: 'Portfolio & services' },
  { icon: IoFilmOutline, label: 'Reels to get discovered' },
  { icon: IoStatsChartOutline, label: 'Reviews & analytics' },
];

const { fullRefundHours, partialRefundHours } = CANCELLATION_POLICY;
const FAQ = [
  {
    q: 'How do I book an artist?',
    a: 'Sign in with your phone number, pick a service and an artist, choose a slot from their live availability, confirm home or studio, and pay the advance. That’s it.',
  },
  { q: 'Which cities is JUVI in?', a: `${CITIES.join(', ')} and more across North-East India.` },
  {
    q: 'What if I need to cancel?',
    a: `Cancel more than ${fullRefundHours} hours before your appointment for a full refund, or between ${partialRefundHours} and ${fullRefundHours} hours for 50%. You can also reschedule from My Bookings.`,
  },
  {
    q: 'Will the artist come to my home?',
    a: 'You choose home or studio when you confirm, depending on what your artist offers. Add your address and any notes for the day.',
  },
  {
    q: 'How do I become a JUVI artist?',
    a: 'Sign in and open the artist area to apply. You can track your application’s status there and finish four short onboarding steps once you’re in.',
  },
  { q: 'Can I use JUVI on the web?', a: 'Yes — this website uses the same account as the app, so your bookings, saved artists and messages are in both.' },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
function useReveal(key?: string) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.lp-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setY(window.scrollY));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
    };
  }, []);
  return y;
}

function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' }) {
  return (
    <Tag className={`lp-reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

function External({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {children}
    </a>
  );
}

function SectionHead({ eyebrow, title, sub, center }: { eyebrow: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`lp-section-head ${center ? 'lp-center-text' : ''}`}>
      <p className="lp-eyebrow">{eyebrow}</p>
      <h2 className="lp-h2">{title}</h2>
      {sub && <p className="lp-sub">{sub}</p>}
    </Reveal>
  );
}

function StoreButtons({ light }: { light?: boolean }) {
  const stores = [
    { url: ENV.APP_STORE_URL, icon: IoLogoApple, top: 'Download on the', name: 'App Store' },
    { url: ENV.PLAY_STORE_URL, icon: IoLogoGooglePlaystore, top: 'Get it on', name: 'Google Play' },
  ];
  return (
    <div className="lp-stores">
      {stores.map((s) => {
        const inner = (
          <>
            <s.icon aria-hidden />
            <span>
              <small>{s.url ? s.top : 'Coming soon to'}</small>
              <strong>{s.name}</strong>
            </span>
          </>
        );
        const cls = `lp-store ${light ? 'lp-store-light' : ''} ${s.url ? '' : 'is-soon'}`;
        return s.url ? (
          <External key={s.name} href={s.url} className={cls}>
            {inner}
          </External>
        ) : (
          <span key={s.name} className={cls} aria-label={`${s.name} — coming soon`}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────
function Header({ scrolled }: { scrolled: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <div className="lp-announce">
        <div className="lp-container lp-announce-inner">
          <span className="lp-announce-text">
            <IoSparklesOutline aria-hidden /> Shop Annalia Beauty
            <span className="lp-hide-sm"> — kohl, lashes, sculpt & pro brushes</span>
          </span>
          <External href={SHOP} className="lp-announce-link">
            Shop now <IoArrowForward aria-hidden />
          </External>
        </div>
      </div>

      <header className={`lp-nav ${scrolled ? 'is-scrolled' : 'is-top'} ${open ? 'is-open' : ''}`}>
        <div className="lp-container lp-nav-inner">
          <Link to="/" className="lp-wordmark" aria-label="JUVI home" onClick={close}>
            JUVI
          </Link>
          <nav className="lp-nav-links" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="lp-nav-actions">
            <Link to="/login" className="lp-link-quiet lp-hide-md">
              Sign in
            </Link>
            <a href="/app" className="lp-btn lp-btn-ghost lp-btn-sm lp-hide-sm">
              <IoPhonePortraitOutline aria-hidden /> Get App
            </a>
            <Link to="/login" className="lp-btn lp-btn-dark lp-btn-sm">
              Book now
            </Link>
            <button
              type="button"
              className="lp-burger"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="lp-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <IoClose /> : <IoMenu />}
            </button>
          </div>
        </div>
      </header>

      <div id="lp-menu" className={`lp-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="lp-menu-links" aria-label="Menu">
          {MENU.map((n, i) => (
            <Link key={n.to} to={n.to} onClick={close} style={{ transitionDelay: open ? `${80 + i * 45}ms` : '0ms' }} tabIndex={open ? 0 : -1}>
              <span>0{i + 1}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="lp-menu-foot">
          <Link to="/login" className="lp-btn lp-btn-dark" onClick={close} tabIndex={open ? 0 : -1}>
            Sign in / Book <IoArrowForward aria-hidden />
          </Link>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="lp-menu-mail" tabIndex={open ? 0 : -1}>
            <IoMailOutline aria-hidden /> {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </>
  );
}

// ─── Sections ───────────────────────────────────────────────────────────────
// Full-bleed marketing hero (YesMadam / Urban Company pattern): cross-fading
// looks behind a dark scrim, a bold promise, three clear actions.
const HERO_SLIDES = [
  { src: IMG.hero, label: 'Soft glam', pos: '50% 22%' },
  { src: IMG.bridal, label: 'Indian bridal', pos: '50% 18%' },
  { src: IMG.party, label: 'Party glam', pos: '50% 25%' },
];

function Hero() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5200);
    return () => window.clearInterval(t);
  }, []);

  return (
    <section className="lp-hero" id="top">
      <div className="lp-hero-media" aria-hidden>
        {HERO_SLIDES.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt=""
            className={i === slide ? 'is-active' : ''}
            style={{ objectPosition: s.pos }}
            {...(i === 0 ? { fetchpriority: 'high' } : { loading: 'lazy' })}
          />
        ))}
        <span className="lp-hero-scrim" />
      </div>

      <div className="lp-container lp-hero-inner">
        <p className="lp-hero-kicker lp-in" style={{ animationDelay: '60ms' }}>
          <span className="lp-dot" /> Now live across North-East India
        </p>
        <h1 className="lp-hero-title lp-in" style={{ animationDelay: '140ms' }}>
          The North-East’s top <mark>makeup artists</mark>, at your doorstep.
        </h1>
        <p className="lp-hero-sub lp-in" style={{ animationDelay: '220ms' }}>
          Bridal, party, hair, nails and skin — see real work, pick a live slot, and get ready at home or in the
          studio.
        </p>
        <div className="lp-hero-ctas lp-in" style={{ animationDelay: '300ms' }}>
          <Link to="/login" className="lp-btn lp-btn-pink">
            Book an artist <IoArrowForward aria-hidden />
          </Link>
          <a href="/app" className="lp-btn lp-btn-white">
            <IoPhonePortraitOutline aria-hidden /> Download the app
          </a>
          <Link to="/partner" className="lp-btn lp-btn-glass">
            Join as an artist
          </Link>
        </div>
        <div className="lp-hero-dots lp-in" style={{ animationDelay: '380ms' }}>
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              className={i === slide ? 'is-active' : ''}
              onClick={() => setSlide(i)}
              aria-label={`Show ${s.label}`}
              aria-pressed={i === slide}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// Round "What are you looking for?" picker overlapping the hero (Urban
// Company style) — the fastest path from landing to a category.
function ServicePicker() {
  return (
    <div className="lp-container lp-picker-wrap">
      <Reveal className="lp-picker">
        <p className="lp-picker-title">What are you looking for?</p>
        <div className="lp-picker-row">
          {HOME_CATEGORY_CARDS.map((c) => (
            <Link key={c.title} to="/login" className="lp-picker-item" aria-label={`Book ${c.title}`}>
              <span className="lp-picker-img">
                <img src={c.image} alt="" loading="lazy" />
              </span>
              <span className="lp-picker-label">{c.title}</span>
            </Link>
          ))}
        </div>
      </Reveal>
    </div>
  );
}


// "At a glance" band (the marketing stats strip competitors lead with).
// Only facts the product can stand behind — no invented download counts.
function AtAGlance() {
  const stats = [
    { value: '8', label: 'Beauty specialities', note: 'Bridal to skin & facials' },
    { value: `${CITIES.length}+`, label: 'North-East cities', note: CITIES.slice(0, 3).join(' · ') + ' …' },
    { value: '2', label: 'Ways to get ready', note: 'At home or in the studio' },
    { value: `${fullRefundHours}h`, label: 'Full-refund window', note: 'Cancel early, pay nothing' },
  ];
  return (
    <section className="lp-glance" aria-label="JUVI at a glance">
      <div className="lp-container">
        <div className="lp-glance-grid">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 70} className="lp-glance-item">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.note}</small>
          </Reveal>
        ))}
        </div>
      </div>
    </section>
  );
}

function CityMarquee() {
  const row = [...CITIES, ...CITIES];
  return (
    <div className="lp-marquee" role="note" aria-label={`Live in ${CITIES.join(', ')} and more`}>
      <div className="lp-marquee-track" aria-hidden>
        {[0, 1].map((k) => (
          <div className="lp-marquee-group" key={k}>
            {row.map((c, i) => (
              <span key={`${k}-${i}`}>
                {c} <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Services() {
  return (
    <section className="lp-section" id="services">
      <div className="lp-container">
        <div className="lp-head-row">
          <SectionHead
            eyebrow="The services"
            title={
              <>
                Every occasion, <em>one artist away.</em>
              </>
            }
            sub="From your wedding morning to a Friday night out — book a specialist for exactly what you need."
          />
          <Reveal className="lp-head-aside">
            <Link to="/login" className="lp-text-link">
              Explore all artists <IoArrowForward aria-hidden />
            </Link>
          </Reveal>
        </div>
        <div className="lp-bento">
          {HOME_CATEGORY_CARDS.map((c, i) => (
            <Reveal key={c.title} delay={(i % 4) * 70} className={`lp-tile lp-tile-${i}`}>
              <Link to="/login" className="lp-tile-link" aria-label={`Book ${c.title}`}>
                <img src={c.image} alt="" loading="lazy" />
                <span className="lp-tile-shade" />
                <span className="lp-tile-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="lp-tile-label">
                  {c.title}
                  <IoArrowForward aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="lp-section lp-how" id="how">
      <div className="lp-container">
        <SectionHead
          eyebrow="How it works"
          title={
            <>
              Booked in minutes, <em>not messages.</em>
            </>
          }
        />
        <ol className="lp-steps">
          {STEPS.map((s, i) => (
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
  );
}

function WhyJuvi() {
  const items = [
    { icon: IoLocationOutline, title: 'Made for the North-East', body: `Artists across ${CITIES.slice(0, 4).join(', ')} and beyond — people who know your occasions.` },
    { icon: IoCashOutline, title: 'Transparent pricing', body: 'A full price breakdown at checkout. Pay an advance to confirm, the rest after your service.' },
    {
      icon: IoShieldCheckmarkOutline,
      title: 'Fair cancellations',
      body: `Full refund more than ${fullRefundHours} hours ahead, 50% between ${partialRefundHours}–${fullRefundHours} hours. Or simply reschedule.`,
    },
    { icon: IoChatbubbleOutline, title: 'A team on chat', body: 'Message the JUVI team live from your booking — before, during or after.' },
  ];
  return (
    <section className="lp-section">
      <div className="lp-container lp-promise">
        <Reveal className="lp-promise-visual">
          <img src={IMG.bridal} alt="Indian bridal makeup with veil and jewellery" loading="lazy" />
          <span className="lp-promise-tag">The bridal edit</span>
        </Reveal>
        <div className="lp-promise-copy">
          <SectionHead
            eyebrow="Why JUVI"
            title={
              <>
                Your big day deserves <em>zero guesswork.</em>
              </>
            }
            sub="Know the price before you pay, know the policy before you book, and talk to us whenever you need."
          />
          <div className="lp-promise-list">
            {items.map((it, i) => (
              <Reveal key={it.title} delay={60 * (i + 1)} className="lp-promise-item">
                <it.icon aria-hidden />
                <div>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MeetAnnalia() {
  return (
    <section className="lp-annalia" id="annalia">
      <div className="lp-container lp-annalia-grid">
        <Reveal className="lp-annalia-visual">
          <div className="lp-annalia-arch" aria-hidden />
          <img src={IMG.annalia} alt="Annalia Zhimomi holding a makeup brush" loading="lazy" />
          <div className="lp-annalia-caption">
            <span className="lp-signature" aria-hidden>
              Annalia
            </span>
            <span className="lp-annalia-role">Makeup artist · Dimapur, Nagaland</span>
          </div>
          <span className="lp-sparkle lp-an-s1" aria-hidden>
            ✦
          </span>
          <span className="lp-sparkle lp-an-s2" aria-hidden>
            ✦
          </span>
        </Reveal>

        <div className="lp-annalia-copy">
          <Reveal>
            <p className="lp-eyebrow lp-eyebrow-light">Meet the artist</p>
            <h2 className="lp-h2 lp-h2-light">
              Annalia <em>Zhimomi</em>
            </h2>
            <p className="lp-sub lp-sub-light">
              A makeup artist from Dimapur, Nagaland, with over 11 years in the industry. Annalia is the face behind{' '}
              <External href={ANNALIA_ABOUT_URL} className="lp-inline-link">
                Annalia Beauty
              </External>{' '}
              — named by the press as{' '}
              <External href={PRESS_URL} className="lp-inline-link">
                Nagaland’s first homegrown beauty brand
              </External>{' '}
              — and she teaches the pro courses on JUVI.
            </p>
          </Reveal>

          <Reveal delay={80} className="lp-stats">
            <div>
              <strong>11+</strong>
              <span>years in makeup artistry</span>
            </div>
            <div>
              <strong className="lp-stat-icon">
                <IoBagHandleOutline aria-hidden />
              </strong>
              <span>Her own makeup line, Annalia Beauty</span>
            </div>
            <div>
              <strong className="lp-stat-icon">
                <IoRibbonOutline aria-hidden />
              </strong>
              <span>Pro bridal makeup & hair classes</span>
            </div>
          </Reveal>

          <div className="lp-annalia-cards">
            <Reveal delay={140} className="lp-an-card">
              <IoSchoolOutline aria-hidden />
              <h3>Learn with Annalia</h3>
              <p>Bridal, hair and business courses on JUVI — video lessons and PDF guides at your own pace.</p>
              <Link to="/login" className="lp-text-link lp-text-link-light">
                Explore courses <IoArrowForward aria-hidden />
              </Link>
            </Reveal>
            <Reveal delay={200} className="lp-an-card">
              <IoRibbonOutline aria-hidden />
              <h3>Pro Bridal Makeup & Hair class</h3>
              <p>Hands-on, in-person batches in Nagaland. Details, dates and seats on annalia.beauty.</p>
              <External href={ANNALIA_CLASS_URL} className="lp-text-link lp-text-link-light">
                See the class <IoOpenOutline aria-hidden />
              </External>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// Live price, stock and cart variant for each product, read in the visitor's
// browser from the shop's public product feed (Shopify allows cross-site
// reads). Never stale; if the feed can't be reached the cards simply show
// without prices and link to the product page.
type LiveProduct = { price: number; compareAt: number | null; available: boolean; variantId: number };

function useShopLive() {
  const [live, setLive] = useState<Record<string, LiveProduct>>({});
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${SHOP}/products.json?limit=250`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { products?: { handle: string; variants?: { id: number; price: string; compare_at_price: string | null; available: boolean }[] }[] }) => {
        const map: Record<string, LiveProduct> = {};
        for (const p of data.products ?? []) {
          const v = p.variants?.[0];
          if (!v) continue;
          const price = Number(v.price);
          const compareAt = v.compare_at_price ? Number(v.compare_at_price) : null;
          map[p.handle] = { price, compareAt: compareAt && compareAt > price ? compareAt : null, available: v.available, variantId: v.id };
        }
        setLive(map);
      })
      .catch(() => {
        /* offline or blocked: cards fall back to "Shop now" */
      });
    return () => ctrl.abort();
  }, []);
  return live;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: n % 1 ? 2 : 0 })}`;

// Swipeable best-seller row in annalia.beauty's style, with live prices and
// "Add to cart" (Shopify cart link: adds the item and opens the shop's cart).
function BestSellers() {
  const live = useShopLive();
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, progress: 0 });

  const update = () => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4, progress: max > 0 ? el.scrollLeft / max : 1 });
  };
  useEffect(update, []);

  const page = (dir: 1 | -1) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="lp-bs">
      <Reveal className="lp-bs-head">
        <h3>
          Our <em>best sellers</em>
        </h3>
        <div className="lp-bs-arrows">
          <button type="button" onClick={() => page(-1)} disabled={edge.start} aria-label="Previous products">
            <IoArrowBack />
          </button>
          <button type="button" onClick={() => page(1)} disabled={edge.end} aria-label="More products">
            <IoArrowForward />
          </button>
        </div>
      </Reveal>
      <div className="lp-bs-rail" ref={rail} onScroll={update}>
        {BEST_SELLERS.map((p) => {
          const l = live[p.handle];
          const off = l?.compareAt ? Math.round((1 - l.price / l.compareAt) * 100) : 0;
          const productUrl = `${SHOP}/products/${p.handle}`;
          return (
            <div key={p.handle} className="lp-bs-card">
              <External href={productUrl} className="lp-bs-img" label={`${p.title} on annalia.beauty`}>
                <img src={p.image} alt={p.title} loading="lazy" />
                {off > 0 && <span className="lp-bs-badge">-{off}%</span>}
                {l && !l.available && <span className="lp-bs-badge lp-bs-soldout">Sold out</span>}
              </External>
              <small>Annalia Beauty</small>
              <External href={productUrl} className="lp-bs-name">
                {p.title}
              </External>
              {l && (
                <span className="lp-bs-price">
                  {l.compareAt && <s>{inr(l.compareAt)}</s>}
                  <b>{inr(l.price)}</b>
                </span>
              )}
              {l?.available ? (
                <External href={`${SHOP}/cart/${l.variantId}:1`} className="lp-bs-add" label={`Add ${p.title} to cart on annalia.beauty`}>
                  <IoBagHandleOutline aria-hidden /> Add to cart
                </External>
              ) : (
                <External href={productUrl} className="lp-bs-add lp-bs-add-ghost">
                  {l ? 'View product' : 'Shop now'} <IoArrowForward aria-hidden />
                </External>
              )}
            </div>
          );
        })}
      </div>
      <div className="lp-bs-progress" aria-hidden>
        <span style={{ width: `${Math.max(18, edge.progress * 100)}%` }} />
      </div>
    </div>
  );
}

function Shop() {
  return (
    <section className="lp-section lp-ab" id="shop">
      <div className="lp-container">
        <div className="lp-head-row">
          <SectionHead
            eyebrow="Annalia Beauty"
            title={
              <>
                The artist’s kit, <em>now yours.</em>
              </>
            }
            sub="Shop Annalia’s own makeup line — the brushes, kohl, lashes and sponges she works with, for your vanity."
          />
          <Reveal className="lp-head-aside">
            <External href={SHOP} className="lp-btn lp-ab-btn">
              <IoBagHandleOutline aria-hidden /> Shop all
            </External>
          </Reveal>
        </div>

        <div className="lp-ab-grid">
          {SHOP_FEATURED.map((c, i) => (
            <Reveal key={c.name} delay={i * 70} className="lp-ab-tile">
              <External href={`${SHOP}${c.path}`} className="lp-ab-link" label={`Shop ${c.name} on annalia.beauty`}>
                <span className="lp-ab-img">
                  <img src={c.image} alt={c.alt} loading="lazy" />
                </span>
                <strong>{c.name}</strong>
                <span className="lp-ab-tag">{c.tag}</span>
                <span className="lp-ab-check">Check now</span>
              </External>
            </Reveal>
          ))}
        </div>

        <BestSellers />

        <Reveal className="lp-ab-more">
          <span>Also in the line</span>
          {SHOP_MORE.map((c) => (
            <External key={c.name} href={`${SHOP}${c.path}`} className="lp-ab-pill">
              {c.name}
            </External>
          ))}
        </Reveal>

        <Reveal className="lp-ab-values">
          {SHOP_VALUES.map((v) => (
            <span key={v.label}>
              <i>
                <v.icon aria-hidden />
              </i>
              {v.label}
            </span>
          ))}
        </Reveal>
        <p className="lp-ab-note">Product claims as stated by Annalia Beauty. Orders, prices and delivery are handled on annalia.beauty.</p>
      </div>
    </section>
  );
}

// Real App Store screenshots (public/assets/images/app), cropped below the
// app's greeting; the header here re-creates it without the tester's name.
const APP_SHOTS = { front: '/assets/images/app/home-annalia.jpg', back: '/assets/images/app/home-bridal.jpg' };
const APP_ICON = '/assets/images/app/icon.jpg';

function PhoneShot({ src, label, className = '' }: { src: string; label: string; className?: string }) {
  return (
    <div className={`lp-phone ${className}`} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={!label}>
      <div className="lp-phone-notch" />
      <div className="lp-phone-screen">
        <div className="lp-ps-head">
          <span>
            <small>Good afternoon</small>
            <strong>
              Near You <IoChevronDown />
            </strong>
          </span>
          <span className="lp-ps-avatar">
            <IoPersonOutline />
          </span>
        </div>
        <img src={src} alt="" loading="lazy" />
      </div>
    </div>
  );
}

function AppSection() {
  return (
    <section className="lp-section lp-app" id="app">
      <div className="lp-container lp-app-grid">
        <div className="lp-app-copy">
          <SectionHead
            eyebrow="The JUVI app"
            title={
              <>
                Your beauty diary, <em>in your pocket.</em>
              </>
            }
            sub="Everything on this website and more — booking alerts, reels and rewards, all in one beautifully simple app."
          />
          <div className="lp-app-features">
            {APP_FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 60} className="lp-app-feature">
                <span className="lp-step-icon">
                  <f.icon aria-hidden />
                </span>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120} className="lp-app-get">
            <div className="lp-app-tile">
              <img src={APP_ICON} alt="JUVI app icon" width={64} height={64} loading="lazy" />
              <span>
                <strong>JUVI</strong>
                <small>Free · iPhone & Android</small>
              </span>
            </div>
            <StoreButtons />
          </Reveal>
        </div>

        <Reveal className="lp-phone-wrap">
          <div className="lp-phone-glow" aria-hidden />
          <PhoneShot src={APP_SHOTS.back} className="lp-phone-back" label="" />
          <PhoneShot src={APP_SHOTS.front} label="The JUVI app home screen: Most Booked — Annalia Zhimomi's Bridal Makeup Package" />
          <div className="lp-float lp-float-c">
            <span className="lp-float-icon">
              <IoCalendarOutline aria-hidden />
            </span>
            <span>
              <strong>Booking confirmed</strong>
              <small>Bridal makeup · Sat, 9:00 AM</small>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ForArtists() {
  return (
    <section className="lp-section lp-artists" id="artists">
      <div className="lp-container lp-artists-grid">
        <Reveal className="lp-artists-visual">
          <img src={IMG.editorial} alt="Editorial makeup look" loading="lazy" />
          <div className="lp-artists-badge">
            <IoSparklesOutline aria-hidden />
            <span>
              <strong>Join JUVI</strong>
              <small>Apply in the artist area</small>
            </span>
          </div>
        </Reveal>
        <div>
          <SectionHead
            eyebrow="For artists"
            title={
              <>
                Your craft. <em>Your business.</em>
              </>
            }
            sub="Everything you need to run your bookings in one place — and to be found by clients across the region."
          />
          <div className="lp-feature-grid">
            {ARTIST_FEATURES.map((f, i) => (
              <Reveal key={f.label} delay={i * 50} className="lp-feature">
                <f.icon aria-hidden />
                <span>{f.label}</span>
              </Reveal>
            ))}
          </div>
          <Reveal delay={100} className="lp-artists-cta">
            <Link to="/partner" className="lp-btn lp-btn-dark">
              Apply as an artist <IoArrowForward aria-hidden />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export type FaqItem = { q: string; a: string };
export function Faq({
  items = FAQ,
  id = 'faq',
  eyebrow = 'FAQ',
  title,
}: {
  items?: FaqItem[];
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
}) {
  return (
    <section className="lp-section lp-faq-section" id={id}>
      <div className="lp-container lp-faq-grid">
        <SectionHead
          eyebrow={eyebrow}
          title={
            title ?? (
              <>
                Questions, <em>answered.</em>
              </>
            )
          }
          sub={
            <>
              Can’t find what you need? Write to us at{' '}
              <a className="lp-inline-link lp-inline-dark" href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
              .
            </>
          }
        />
        <div className="lp-faq">
          {items.map((f, i) => (
            <Reveal key={f.q} delay={i * 40}>
              <details className="lp-faq-item" open={i === 0}>
                <summary>
                  {f.q}
                  <span className="lp-faq-icon" aria-hidden>
                    <IoAdd />
                  </span>
                </summary>
                <p>{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: '', topic: 'Booking help', message: '' });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // No backend endpoint for this yet: hand the message to the visitor's own
  // mail app, addressed to support.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `[${form.topic}] ${form.name ? `from ${form.name}` : 'Website enquiry'}`;
    const body = `${form.message}\n\n— ${form.name || 'Sent from the JUVI website'}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="lp-section" id="contact">
      <div className="lp-container">
        <Reveal className="lp-contact">
          <div className="lp-contact-copy">
            <p className="lp-eyebrow lp-eyebrow-light">Get in touch</p>
            <h2 className="lp-h2 lp-h2-light">
              Let’s make it <em>beautiful.</em>
            </h2>
            <p className="lp-sub lp-sub-light">
              Booking help, artist partnerships, press or anything else — we read every message.
            </p>
            <a className="lp-contact-mail" href={`mailto:${SUPPORT_EMAIL}`}>
              <IoMailOutline aria-hidden />
              {SUPPORT_EMAIL}
            </a>
            <p className="lp-contact-cities">
              <IoLocationOutline aria-hidden /> {CITIES.join(' · ')}
            </p>
          </div>
          <form className="lp-form" onSubmit={submit}>
            <label>
              <span>Your name</span>
              <input value={form.name} onChange={set('name')} autoComplete="name" placeholder="Full name" />
            </label>
            <label>
              <span>Topic</span>
              <select value={form.topic} onChange={set('topic')}>
                <option>Booking help</option>
                <option>Becoming a JUVI artist</option>
                <option>Courses</option>
                <option>Partnerships & press</option>
                <option>Something else</option>
              </select>
            </label>
            <label>
              <span>Message</span>
              <textarea value={form.message} onChange={set('message')} rows={4} required placeholder="How can we help?" />
            </label>
            <button type="submit" className="lp-btn lp-btn-light lp-btn-block">
              Send message <IoSend aria-hidden />
            </button>
            <small className="lp-form-note">Opens your email app with the message ready to send.</small>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="lp-section lp-final-section">
      <div className="lp-container">
        <Reveal className="lp-final">
          <img className="lp-final-img lp-final-img-l" src={IMG.party} alt="" loading="lazy" />
          <img className="lp-final-img lp-final-img-r" src={IMG.hero} alt="" loading="lazy" />
          <p className="lp-eyebrow">Your next look</p>
          <h2 className="lp-final-title">
            Ready to <em>glow?</em>
          </h2>
          <p className="lp-sub">Sign in with your phone number and book your first artist today.</p>
          <div className="lp-hero-ctas lp-center">
            <Link to="/login" className="lp-btn lp-btn-pink">
              Get started <IoArrowForward aria-hidden />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer-top">
          <div className="lp-footer-brand">
            <span className="lp-wordmark lp-wordmark-lg">JUVI</span>
            <p className="lp-footer-tag">Luxury beauty on demand, across North-East India.</p>
            <StoreButtons light />
          </div>
          <div className="lp-footer-cols">
            <div>
              <h4>Explore</h4>
              <Link to="/services">Services</Link>
              <Link to="/beauty-artists">Find an artist</Link>
              <Link to="/learn">Makeup courses</Link>
              <Link to="/services#how">How it works</Link>
              <Link to="/#app">The app</Link>
              <Link to="/faq">FAQ</Link>
              <Link to="/login">Sign in</Link>
            </div>
            <div>
              <h4>Annalia</h4>
              <Link to="/about#annalia">Meet Annalia</Link>
              <External href={ANNALIA_CLASS_URL}>Pro classes</External>
              <External href={SHOP}>Annalia Beauty shop</External>
              <External href={`${SHOP}/collections/newly-launched`}>New launches</External>
            </div>
            <div>
              <h4>Company</h4>
              <Link to="/about">About JUVI</Link>
              <Link to="/for-artists">For artists</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy">Privacy policy</Link>
              <Link to="/terms">Terms of service</Link>
              <Link to="/refund-policy">Cancellation & refunds</Link>
            </div>
          </div>
        </div>

        <div className="lp-footer-cities">
          <span>Live in</span>
          {CITIES.map((c) => (
            <em key={c}>{c}</em>
          ))}
          <span>& more</span>
        </div>

        <div className="lp-footer-giant" aria-hidden>
          JUVI
        </div>

        <div className="lp-footer-base">
          <span>© {year} JUVI Beauty Boutique. All rights reserved.</span>
          <span className="lp-credit">
            Designed & developed by{' '}
            <External href="https://innspiremedia.com">Innspire Media</External>
          </span>
          <a href="#" className="lp-to-top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            Back to top <IoArrowUp aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}

// Phone-width only: a booking bar once the hero's buttons are off screen.
function MobileBar({ show }: { show: boolean }) {
  return (
    <div className={`lp-mobilebar ${show ? 'is-shown' : ''}`} aria-hidden={!show}>
      <a href={`mailto:${SUPPORT_EMAIL}`} className="lp-mobilebar-icon" aria-label="Email JUVI" tabIndex={show ? 0 : -1}>
        <IoMailOutline />
      </a>
      <Link to="/login" className="lp-btn lp-btn-pink lp-btn-block" tabIndex={show ? 0 : -1}>
        Book an artist <IoArrowForward aria-hidden />
      </Link>
    </div>
  );
}

// Shared shell for the landing page and the public pages: header, footer,
// mobile booking bar, scroll-reveal, page title, scroll to top or #hash.
// customMeta: the page sets its own title/description/structured data
// (public artist and course pages) — the layout must not overwrite it.
export function MarketingLayout({ title, children, customMeta }: { title: string; children: ReactNode; customMeta?: boolean }) {
  const { pathname, hash } = useLocation();
  useReveal(pathname);
  const y = useScrollY();
  useEffect(() => {
    // Title, description, canonical and share tags from content/publicPages.ts.
    if (!customMeta) applyPublicPageMeta(pathname, title);
  }, [title, pathname, customMeta]);
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  const nearBottom = typeof document !== 'undefined' && y + window.innerHeight > document.documentElement.scrollHeight - 400;

  return (
    <div className="lp">
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <Header scrolled={y > 40} />
      <main id="main">{children}</main>
      <Footer />
      <MobileBar show={y > 640 && !nearBottom} />
    </div>
  );
}

export default function LandingPage() {
  return (
    <MarketingLayout title="JUVI — Luxury Beauty on Demand"><>
        <Hero />
        <ServicePicker />
        <CityMarquee />
        <AtAGlance />
        <Services />
        <HowItWorks />
        <WhyJuvi />
        <MeetAnnalia />
        <Shop />
        <AppSection />
        <ForArtists />
        <Faq />
        <Contact />
        <FinalCta />
      </>
    </MarketingLayout>
  );
}

// Shared with the public pages (MarketingPages.tsx).
export {
  IMG, SUPPORT_EMAIL, SHOP, ANNALIA_CLASS_URL, CITIES, STEPS, ARTIST_FEATURES, FAQ,
  Reveal, External, SectionHead, StoreButtons, HowItWorks, MeetAnnalia, Contact, FinalCta, AtAGlance,
};
