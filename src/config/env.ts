import { DEFAULT_SITE_URL } from '@/content/publicPages';
// Every value comes from .env (see .env.example) — nothing is hardcoded here,
// so the website never ships a key someone didn't deliberately configure.
//
// Each setting is named in full (import.meta.env.VITE_X), never looked up by a
// variable name: a dynamic lookup makes Vite put EVERY VITE_* variable into
// the site's JavaScript — on Vercel that included the automatic
// VITE_VERCEL_* ones (git author name and login, repo, deployment ids).
const clean = (v: string | undefined): string => v?.trim() ?? '';
const RAW = {
  VITE_API_URL: clean(import.meta.env.VITE_API_URL),
  VITE_WS_URL: clean(import.meta.env.VITE_WS_URL),
  VITE_FIREBASE_API_KEY: clean(import.meta.env.VITE_FIREBASE_API_KEY),
  VITE_FIREBASE_AUTH_DOMAIN: clean(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  VITE_FIREBASE_PROJECT_ID: clean(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  VITE_FIREBASE_APP_ID: clean(import.meta.env.VITE_FIREBASE_APP_ID),
  VITE_FIREBASE_MESSAGING_SENDER_ID: clean(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  VITE_GOOGLE_MAPS_KEY: clean(import.meta.env.VITE_GOOGLE_MAPS_KEY),
  VITE_PAYTM_ENV: clean(import.meta.env.VITE_PAYTM_ENV),
  VITE_APP_STORE_URL: clean(import.meta.env.VITE_APP_STORE_URL),
  VITE_WEB_PAYMENTS: clean(import.meta.env.VITE_WEB_PAYMENTS),
  VITE_SITE_URL: clean(import.meta.env.VITE_SITE_URL),
  VITE_PLAY_STORE_URL: clean(import.meta.env.VITE_PLAY_STORE_URL),
};
const read = (key: keyof typeof RAW): string => RAW[key];

export const ENV = {
  API_URL: read('VITE_API_URL').replace(/\/+$/, ''),
  FIREBASE: {
    apiKey: read('VITE_FIREBASE_API_KEY'),
    authDomain: read('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: read('VITE_FIREBASE_PROJECT_ID'),
    appId: read('VITE_FIREBASE_APP_ID'),
    messagingSenderId: read('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  },
  // Chat's live connection. Defaults to the API's own host over wss://, which
  // is how the app's settings pair the two.
  WS_URL: read('VITE_WS_URL') || read('VITE_API_URL').replace(/\/+$/, '').replace(/^http/, 'ws'),
  GOOGLE_MAPS_KEY: read('VITE_GOOGLE_MAPS_KEY'),
  PAYTM_ENV: read('VITE_PAYTM_ENV') || 'STAGING',
  // Website payments (Paytm). OFF unless the build sets VITE_WEB_PAYMENTS=true —
  // the backend's web return route must exist first (README → Payments).
  WEB_PAYMENTS: read('VITE_WEB_PAYMENTS') === 'true',
  // Public address used for canonical links and share previews. Optional:
  // defaults to the live site (content/publicPages.ts → DEFAULT_SITE_URL).
  SITE_URL: (read('VITE_SITE_URL') || DEFAULT_SITE_URL).replace(/\/+$/, ''),
  // Landing page store buttons (public links); override in .env if needed.
  APP_STORE_URL: read('VITE_APP_STORE_URL') || 'https://apps.apple.com/app/juvi/id6787046486',
  PLAY_STORE_URL: read('VITE_PLAY_STORE_URL') || 'https://play.google.com/store/apps/details?id=com.juvi.app',
};

// Settings the site can't work without. Shown on a setup screen instead of
// failing with a blank page or a confusing network error.
export const missingEnv = (): string[] => {
  const missing: string[] = [];
  if (!ENV.API_URL) missing.push('VITE_API_URL');
  if (!ENV.FIREBASE.apiKey) missing.push('VITE_FIREBASE_API_KEY');
  if (!ENV.FIREBASE.authDomain) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!ENV.FIREBASE.projectId) missing.push('VITE_FIREBASE_PROJECT_ID');
  if (!ENV.FIREBASE.appId) missing.push('VITE_FIREBASE_APP_ID');
  return missing;
};
