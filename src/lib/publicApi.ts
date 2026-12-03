import { useEffect, useState } from 'react';
import { ENV } from '@/config/env';
import { isWebImage } from '@/utils/image';

// Read-only calls for the public (signed-out) artist and course pages. Plain
// fetch, no session: these endpoints are public on the backend, and this
// module must also run at build time (prerender), where the app's API client
// — which reads the saved sign-in from browser storage — can't.

export interface PublicService {
  id: string;
  name: string;
  price: number | null;
  durationMin: number | null;
  description: string | null;
  category: string | null;
}

export interface PublicArtist {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  city: string | null;
  photoUrl: string | null;
  isVerified: boolean;
  startingPrice: number | null;
  categories: string[];
  services: PublicService[];
  portfolio: { id: string; imageUrl: string; caption: string | null }[];
}

export interface PublicCourse {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  level: string | null;
  thumbnailUrl: string | null;
  category: string | null;
  lessonCount: number | null;
  totalDurationSeconds: number | null;
}

const api = (path: string, base = ENV.API_URL) => `${base.replace(/\/+$/, '')}${path}`;

async function getJson(url: string, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const img = (u: unknown) => (typeof u === 'string' && isWebImage(u) ? u : null);
const num = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : null);

export function toPublicArtist(raw: any): PublicArtist {
  const services: PublicService[] = (Array.isArray(raw?.services) ? raw.services : []).map((s: any) => ({
    id: String(s.id),
    name: s.name || s.title || 'Service',
    price: num(s.price),
    durationMin: num(s.durationMin ?? s.duration),
    description: s.description || null,
    category: s.category || null,
  }));
  const portfolioRaw = Array.isArray(raw?.portfolioItems) ? raw.portfolioItems : Array.isArray(raw?.portfolio) ? raw.portfolio : [];
  return {
    id: String(raw.id),
    name: raw.name || raw.user?.name || 'JUVI artist',
    title: raw.title || null,
    bio: raw.bio || null,
    city: raw.city || null,
    photoUrl: img(raw.photoUrl) ?? img(raw.user?.profileImage),
    isVerified: !!raw.isVerified,
    startingPrice: num(raw.startingPrice) ?? (services.length ? Math.min(...services.map((s) => s.price ?? Infinity)) : null),
    categories: Array.isArray(raw.category) ? raw.category : [...new Set(services.map((s) => s.category).filter(Boolean) as string[])],
    services,
    portfolio: portfolioRaw
      .map((p: any) => ({ id: String(p.id), imageUrl: img(p.imageUrl), caption: p.caption || null }))
      .filter((p: { imageUrl: string | null }) => !!p.imageUrl),
  };
}

export function toPublicCourse(raw: any): PublicCourse {
  return {
    id: String(raw.id),
    title: raw.title || 'Course',
    description: raw.description || null,
    price: num(raw.price),
    level: raw.level || null,
    thumbnailUrl: img(raw.thumbnailUrl),
    category: typeof raw.category === 'string' ? raw.category : raw.category?.name || null,
    lessonCount: num(raw.lessonCount),
    totalDurationSeconds: num(raw.totalDurationSeconds),
  };
}

// Every artist the public discovery feed lists (pages of 50, up to 10 pages).
export async function fetchPublicArtists(base?: string): Promise<PublicArtist[]> {
  const out: PublicArtist[] = [];
  for (let page = 1; page <= 10; page++) {
    const data = await getJson(api(`/discovery?page=${page}&limit=50`, base));
    const items: any[] = data.artists || data.items || [];
    out.push(...items.map(toPublicArtist));
    const total = Number(data.total) || 0;
    if (!items.length || out.length >= total) break;
  }
  const seen = new Set<string>();
  return out.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
}

export async function fetchPublicArtist(id: string, base?: string): Promise<PublicArtist> {
  const data = await getJson(api(`/artist/${encodeURIComponent(id)}`, base));
  if (!data?.artistProfile) throw new Error('Artist not found');
  return toPublicArtist({ ...data.artistProfile, portfolioItems: data.artistProfile.portfolioItems });
}

export async function fetchPublicCourses(base?: string): Promise<PublicCourse[]> {
  const data = await getJson(api('/courses', base));
  return (data.courses || data.items || []).map(toPublicCourse);
}

export async function fetchPublicCourse(id: string, base?: string): Promise<PublicCourse> {
  const data = await getJson(api(`/courses/${encodeURIComponent(id)}`, base));
  if (!data?.course) throw new Error('Course not found');
  return toPublicCourse(data.course);
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ─── Data baked into prerendered pages ─────────────────────────────────────
// The build renders /beauty-artists and /learn with data it fetched and puts
// that data in <script id="juvi-public-data">, so the browser shows the same
// list immediately instead of flashing a loader. During the build itself the
// prerender script primes it with setPrerenderData().
const PRIMED: Record<string, unknown> = {};
export const setPrerenderData = (key: string, value: unknown) => {
  PRIMED[key] = value;
};

function embedded<T>(key: string): T | undefined {
  if (key in PRIMED) return PRIMED[key] as T;
  if (typeof document === 'undefined') return undefined;
  try {
    const el = document.getElementById('juvi-public-data');
    const all = el?.textContent ? JSON.parse(el.textContent) : null;
    return all?.[key] as T | undefined;
  } catch {
    return undefined;
  }
}

export type Loadable<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: string };

// Loads public data once per key, starting from embedded data when present.
export function usePublicData<T>(key: string, load: () => Promise<T>): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>(() => {
    const d = embedded<T>(key);
    return d !== undefined ? { status: 'ready', data: d } : { status: 'loading' };
  });
  useEffect(() => {
    if (state.status === 'ready' && embedded<T>(key) !== undefined) return;
    let alive = true;
    setState({ status: 'loading' });
    load()
      .then((data) => alive && setState({ status: 'ready', data }))
      .catch((e) => alive && setState({ status: 'error', error: e instanceof Error ? e.message : 'Could not load' }));
    return () => {
      alive = false;
    };
    // Reload only when the key changes (a different artist or course).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}
