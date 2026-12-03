import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IoArrowForward, IoCheckmarkCircle, IoLocationOutline, IoPlayCircleOutline } from 'react-icons/io5';
import { MarketingLayout, Reveal } from '@/screens/landing/LandingPage';
import { PageHero } from '@/screens/landing/MarketingPages';
import { applyPageMeta } from '@/lib/seo';
import { ENV } from '@/config/env';
import { artistLd, courseLd } from '@/content/structuredData';
import { PUBLIC_PAGES } from '@/content/publicPages';
import { persist, Keys } from '@/utils/storage';
import {
  fetchPublicArtist,
  fetchPublicArtists,
  fetchPublicCourse,
  fetchPublicCourses,
  usePublicData,
  type PublicArtist,
  type PublicCourse,
} from '@/lib/publicApi';
import '@/screens/landing/pages.css';

// Public, read-only artist and course pages for visitors and search engines
// (no sign-in needed). Booking and buying happen in the app: the buttons send
// signed-in people to the app's own page and everyone else to sign in.
// /beauty-artists and /learn are rendered to HTML at build time; the detail
// pages are rendered in the browser.

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const site = () => ENV.SITE_URL;
const listMeta = (path: string) => PUBLIC_PAGES.find((p) => p.path === path)!;

// Whether this browser has a saved sign-in. Read after mount (not at import)
// so these pages can also be rendered at build time, where there's no storage.
function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    try {
      setSignedIn(!!persist.get<string>(Keys.REFRESH_TOKEN));
    } catch {
      /* storage blocked — treat as signed out */
    }
  }, []);
  return signedIn;
}

function Status({ state, what }: { state: { status: string; error?: string }; what: string }) {
  if (state.status === 'loading') return <p className="lp-page-note lp-page-note-center">Loading {what}…</p>;
  if (state.status === 'error') return <p className="lp-page-note lp-page-note-center">Couldn’t load {what} right now. Please try again in a moment.</p>;
  return null;
}

// ─── /beauty-artists ────────────────────────────────────────────────────────
export function PublicArtistsPage() {
  const meta = listMeta('/beauty-artists');
  const state = usePublicData<PublicArtist[]>('artists', () => fetchPublicArtists());
  const artists = state.status === 'ready' ? state.data : [];
  return (
    <MarketingLayout title={meta.title}>
      <PageHero
        eyebrow="Find an artist"
        title={
          <>
            Book home beauty <mark>artists.</mark>
          </>
        }
        sub="Makeup and beauty artists across North-East India — see their services, prices and work, then book at home or in their studio."
      />
      <section className="lp-section">
        <div className="lp-container">
          <Status state={state} what="artists" />
          {state.status === 'ready' && artists.length === 0 && <p className="lp-page-note lp-page-note-center">No artists listed yet — check back soon.</p>}
          <ul className="lp-svc-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {artists.map((a, i) => (
              <Reveal key={a.id} as="li" delay={(i % 4) * 60} className="lp-svc-card">
                <Link to={`/beauty-artists/${a.id}`} className="lp-svc-link">
                  <span className="lp-svc-img">
                    {a.photoUrl ? <img src={a.photoUrl} alt={`${a.name}, ${a.title || 'makeup artist'}${a.city ? ` in ${a.city}` : ''}`} loading="lazy" /> : null}
                  </span>
                  <span className="lp-svc-body">
                    <strong>
                      {a.name}
                      {a.isVerified && <IoCheckmarkCircle aria-label="Verified" style={{ marginLeft: 6, verticalAlign: '-2px', color: '#884952' }} />}
                    </strong>
                    <span>
                      {[a.title || 'Makeup artist', a.city].filter(Boolean).join(' · ')}
                      {a.startingPrice !== null && Number.isFinite(a.startingPrice) ? ` · from ${rupees(a.startingPrice)}` : ''}
                    </span>
                    <span className="lp-svc-cta">
                      View profile <IoArrowForward aria-hidden />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </MarketingLayout>
  );
}

// ─── /beauty-artists/:artistId ──────────────────────────────────────────────
export function PublicArtistPage({ artistId }: { artistId: string }) {
  const signedIn = useSignedIn();
  const state = usePublicData<PublicArtist>(`artist:${artistId}`, () => fetchPublicArtist(artistId));
  const a = state.status === 'ready' ? state.data : null;

  useEffect(() => {
    const path = `/beauty-artists/${artistId}`;
    if (state.status === 'error') {
      applyPageMeta({ title: 'Artist not found | JUVI', path, noindex: true });
      return;
    }
    if (!a) return;
    const where = a.city ? ` in ${a.city}` : '';
    // A short, plain job title reads best in search results; long ones (or
    // ones with their own "|") fall back to a generic one.
    const what = a.title && a.title.length <= 40 && !a.title.includes('|') ? a.title : 'Makeup Artist';
    const services = a.services.slice(0, 4).map((s) => s.name).join(', ');
    applyPageMeta({
      title: `${a.name} — ${what}${where} | JUVI`,
      description: `Book ${a.name}, ${what.toLowerCase()}${where}, on JUVI.${services ? ` Services: ${services}.` : ''}${a.startingPrice !== null && Number.isFinite(a.startingPrice) ? ` From ${rupees(a.startingPrice)}.` : ''}`,
      path,
      image: a.photoUrl,
      jsonLd: artistLd(site(), a),
    });
  }, [a, artistId, state.status]);

  const bookHref = signedIn ? `/artist/${artistId}` : '/login';
  return (
    <MarketingLayout title="Artist | JUVI" customMeta>
      {state.status === 'error' ? (
        <PageHero eyebrow="Artist" title="Artist not found" sub="This artist may no longer be on JUVI." actions={<Link to="/beauty-artists" className="lp-btn lp-btn-pink">See all artists</Link>} />
      ) : !a ? (
        <PageHero eyebrow="Artist" title="Loading…" />
      ) : (
        <>
          <PageHero
            eyebrow={[a.title || 'Makeup artist', a.city].filter(Boolean).join(' · ')}
            title={a.name}
            sub={a.bio || undefined}
            image={a.photoUrl || undefined}
            actions={
              <Link to={bookHref} className="lp-btn lp-btn-pink">
                Book {a.name.split(' ')[0]} <IoArrowForward aria-hidden />
              </Link>
            }
          />
          <section className="lp-section">
            <div className="lp-container">
              <h2 className="lp-h2">Services</h2>
              {a.services.length === 0 ? (
                <p className="lp-page-note">This artist hasn’t listed services yet.</p>
              ) : (
                <ul className="lp-faq-grid" style={{ listStyle: 'none', padding: 0 }}>
                  {a.services.map((s) => (
                    <li key={s.id} className="lp-faq-item" style={{ padding: '18px 20px' }}>
                      <strong>{s.name}</strong>
                      <div style={{ opacity: 0.8, marginTop: 4 }}>
                        {[s.price !== null ? rupees(s.price) : null, s.durationMin ? `${s.durationMin} min` : null, s.category].filter(Boolean).join(' · ')}
                      </div>
                      {s.description && <p style={{ margin: '8px 0 0' }}>{s.description}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {a.city && (
                <p className="lp-page-note">
                  <IoLocationOutline aria-hidden /> Based in {a.city}. Exact prices, travel and open times are shown when you book.
                </p>
              )}
            </div>
          </section>
          {a.portfolio.length > 0 && (
            <section className="lp-section lp-section-tight">
              <div className="lp-container">
                <h2 className="lp-h2">Portfolio</h2>
                <div className="lp-svc-grid">
                  {a.portfolio.slice(0, 12).map((p, i) => (
                    <div key={p.id} className="lp-svc-card">
                      <span className="lp-svc-img">
                        <img src={p.imageUrl} alt={p.caption || `Makeup by ${a.name} — portfolio photo ${i + 1}`} loading="lazy" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </MarketingLayout>
  );
}

// ─── /learn ─────────────────────────────────────────────────────────────────
const duration = (sec: number | null) => (sec && sec > 0 ? (sec >= 3600 ? `${Math.round(sec / 360) / 10} h` : `${Math.max(1, Math.round(sec / 60))} min`) : null);

export function PublicCoursesPage() {
  const meta = listMeta('/learn');
  const state = usePublicData<PublicCourse[]>('courses', () => fetchPublicCourses());
  const courses = state.status === 'ready' ? state.data : [];
  return (
    <MarketingLayout title={meta.title}>
      <PageHero
        eyebrow="Learn with Annalia"
        title={
          <>
            Makeup courses by <mark>Annalia.</mark>
          </>
        }
        sub="Professional techniques — bridal, contouring, skin prep and more — in video lessons you take at your own pace."
      />
      <section className="lp-section">
        <div className="lp-container">
          <Status state={state} what="courses" />
          {state.status === 'ready' && courses.length === 0 && <p className="lp-page-note lp-page-note-center">New courses are on the way.</p>}
          <ul className="lp-svc-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {courses.map((c, i) => (
              <Reveal key={c.id} as="li" delay={(i % 4) * 60} className="lp-svc-card">
                <Link to={`/learn/${c.id}`} className="lp-svc-link">
                  <span className="lp-svc-img">{c.thumbnailUrl ? <img src={c.thumbnailUrl} alt={`${c.title} — course by Annalia`} loading="lazy" /> : null}</span>
                  <span className="lp-svc-body">
                    <strong>{c.title}</strong>
                    <span>
                      {[c.category, c.lessonCount ? `${c.lessonCount} lesson${c.lessonCount === 1 ? '' : 's'}` : null, c.price !== null ? (c.price > 0 ? rupees(c.price) : 'Free') : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    <span className="lp-svc-cta">
                      View course <IoArrowForward aria-hidden />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </MarketingLayout>
  );
}

// ─── /learn/:courseId ───────────────────────────────────────────────────────
export function PublicCoursePage({ courseId }: { courseId: string }) {
  const signedIn = useSignedIn();
  const state = usePublicData<PublicCourse>(`course:${courseId}`, () => fetchPublicCourse(courseId));
  const c = state.status === 'ready' ? state.data : null;

  useEffect(() => {
    const path = `/learn/${courseId}`;
    if (state.status === 'error') {
      applyPageMeta({ title: 'Course not found | JUVI', path, noindex: true });
      return;
    }
    if (!c) return;
    applyPageMeta({
      title: `${c.title} | Makeup Course | JUVI`,
      description: c.description || `${c.title} — a makeup course by Annalia on JUVI.`,
      path,
      image: c.thumbnailUrl,
      jsonLd: courseLd(site(), c),
    });
  }, [c, courseId, state.status]);

  const enrolHref = signedIn ? `/courses/${courseId}` : '/login';
  const facts = c
    ? [c.category, c.level ? c.level.charAt(0) + c.level.slice(1).toLowerCase() : null, c.lessonCount ? `${c.lessonCount} lessons` : null, duration(c.totalDurationSeconds)].filter(Boolean).join(' · ')
    : '';
  return (
    <MarketingLayout title="Course | JUVI" customMeta>
      {state.status === 'error' ? (
        <PageHero eyebrow="Course" title="Course not found" sub="This course may no longer be available." actions={<Link to="/learn" className="lp-btn lp-btn-pink">See all courses</Link>} />
      ) : !c ? (
        <PageHero eyebrow="Course" title="Loading…" />
      ) : (
        <>
          <PageHero
            eyebrow={facts || 'Learn with Annalia'}
            title={c.title}
            image={c.thumbnailUrl || undefined}
            actions={
              <Link to={enrolHref} className="lp-btn lp-btn-pink">
                <IoPlayCircleOutline aria-hidden /> {c.price && c.price > 0 ? `Enrol — ${rupees(c.price)}` : 'Start for free'}
              </Link>
            }
          />
          {c.description && (
            <section className="lp-section lp-section-tight">
              <div className="lp-container lp-legal">
                <article className="lp-legal-body" style={{ whiteSpace: 'pre-line' }}>
                  <h2 className="lp-h2">About this course</h2>
                  <p>{c.description}</p>
                </article>
              </div>
            </section>
          )}
        </>
      )}
    </MarketingLayout>
  );
}
