# JUVI website

The JUVI app for the browser — customer and artist — using the same backend
API as the mobile app. Phone-first layout; on a desktop it shows as a centred
app-width column.

Built with Vite, React 18, TypeScript, React Router, React Query and the
Firebase JS SDK. Screens are ported from the mobile app
(`../frontend/src/screens`) with the same colours, fonts, spacing and copy:
`src/lib/rn.ts` turns the app's React Native style numbers into CSS.

## Run it

Needs Node 20 or newer.

```bash
cd web
npm install
cp .env.example .env     # then fill in the values (see below)
npm run dev              # http://localhost:5173
```

Other commands:

```bash
npm run typecheck        # TypeScript only
npm run build            # typecheck + production build into dist/
npm run preview          # serve the production build locally
```

If a required setting is missing, the site shows a "Website settings missing"
page listing which ones, instead of failing.

## Settings (.env)

Names only — the values are yours and `.env` is never committed.

| Name | Required | What it is |
|---|---|---|
| `VITE_API_URL` | yes | The JUVI backend (same API the app uses) |
| `VITE_WS_URL` | no | Chat's live connection; defaults to the API host over `wss://` |
| `VITE_FIREBASE_API_KEY` | yes | Firebase **Web app** config, same project as the mobile app |
| `VITE_FIREBASE_AUTH_DOMAIN` | yes | 〃 |
| `VITE_FIREBASE_PROJECT_ID` | yes | 〃 |
| `VITE_FIREBASE_APP_ID` | yes | 〃 |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | no | 〃 |
| `VITE_GOOGLE_MAPS_KEY` | no | Only to name the browser's location on Home ("Dimapur"); without it the header says "Near You" |
| `VITE_PAYTM_ENV` | no | Not used by the checkout (the backend's answer names the Paytm host) |
| `VITE_SITE_URL` | no | The public address, e.g. `https://www.example.com` — used for canonical links, share previews, `robots.txt` and `sitemap.xml`. On Vercel it falls back to the project's production domain; elsewhere, without it, links stay relative and no sitemap is built |
| `VITE_WEB_PAYMENTS` | no | `true` turns website payments on — read Payments first. Off when unset |
| `VITE_APP_STORE_URL` | no | Overrides the landing page App Store link (defaults to the live JUVI listing) |
| `VITE_PLAY_STORE_URL` | no | 〃 for Android |

Every `VITE_*` value ends up in the built site and is readable by anyone who
loads it — only browser-safe, public identifiers belong here.

## Sign-in

Firebase phone sign-in with invisible reCAPTCHA, then the backend's
`POST /auth/verify-firebase-token` — the same exchange the app makes. The
session (access + refresh token) is kept in `localStorage`; the API client
refreshes an expired token once for all waiting requests, like the app.

## What's on the site

**Customers:** Home, Explore (search, filters, trending, saved), Reels, artist
and service pages, reviews, Trend Decode, Learn with Annalia (courses, video
and PDF lessons with syllabus), booking (pick a date/time from live slots,
confirm with home/studio, address, notes and price breakdown), My Bookings
(detail, start/finish code, cancel with refund request, reschedule, write a
review), Messages (chat with the JUVI team, live), You (edit profile, saved
addresses, Refer & Earn, JUVI Rewards, notifications), Settings (notification
preferences, blocked accounts, help, terms & privacy, delete account).

**Artists** (`/partner`): Home (new bookings, stats, reels, learning),
Schedule (accept/decline, start/finish codes, cancel), Availability (working
hours, pause, Block time), Inbox, Earnings (withdraw, payout history,
bank/UPI details), Account (edit profile, services, portfolio, studio &
location, my reels with upload, reviews with replies, subscription,
analytics). Signed-in customers who aren't artists see their artist
application here (status, then four onboarding steps).

## Testing sign-in locally

Firebase test phone numbers (Firebase console → Authentication → Sign-in
method → Phone → test numbers) still hit reCAPTCHA in a browser, and
headless browsers usually get an image challenge. For local runs only, set
`VITE_FIREBASE_TEST_MODE=true`: the site then uses Firebase's
`appVerificationDisabledForTesting`, which skips reCAPTCHA for test numbers
(real numbers stop working). It is ignored in production builds.

## Payments (built, OFF by default)

The website's Paytm checkout is built but switched **off**. While
`VITE_WEB_PAYMENTS` is unset (or anything but `true`), every pay step —
booking advance, remaining balance, course, subscription — shows the
clearly-labelled "PAYMENT PLACEHOLDER", nothing is charged, and the site
**doesn't create bookings** (a booking only exists once its advance is
paid; bookings made in the app can be cancelled, rescheduled etc. here).

**How it works when on** (same merchant and same hosted page as the app):

1. The site asks the backend for an order with `platform: "WEB"`
   (`POST /payments/create-order`, `POST /courses/:id/purchase`,
   `POST /subscription/subscribe`). The backend prices it, signs it with the
   merchant key (which never leaves the server) and answers `mid`,
   `orderId`, `txnToken` and `checkoutHost`.
2. The site posts `mid`, `orderId` and `txnToken` to
   `https://<checkoutHost>/theia/api/v1/showPaymentPage` in a full-page
   redirect. `checkoutHost` must come from the backend and be one of Paytm's
   two hosts (`secure.paytmpayments.com`, `securestage.paytmpayments.com`),
   otherwise the site refuses to continue. No Paytm key or MID is in the site.
3. After paying, Paytm returns the customer to the backend's web return
   route, which redirects to `/payment/return?orderId=…` on the site.
4. `/payment/return` asks the backend: bookings → `POST /payments/verify`,
   then polls `GET /payments/status/:bookingId`; courses → polls the course
   until it shows as bought; subscriptions → `POST /subscription/confirm`.
   It never trusts the URL itself.

With payments on, Checkout creates the booking (`POST /bookings`, same
fields as the app) and then opens its pay step.

**Switch-on order** — don't skip ahead, or customers pay and land on the
app's "return to the JUVI app" page:

1. **Backend** (separate change, already designed): accept `platform` on the
   three order endpoints, store it (additive migration: a `platform` column
   on `payments` and `course_purchases`, `lastPaymentPlatform` on
   `artist_subscriptions`), use a separate callback for web orders
   (`PAYMENT_RETURN_URL_WEB` → a new `/payments/paytm/web-return` route that
   settles via Paytm's order status and redirects only to `WEB_APP_URL`),
   and mark web order ids `JUVI_A_W_…`, `JUVI_F_W_…`, `JUVI_C_W_…`,
   `SUB-W-…` (the type stays first, so the webhook's `JUVI_C_` routing keeps
   working). Leave `PAYMENT_RETURN_URL` unchanged — the app depends on it.
   Fix first: late payments reviving expired bookings, and duplicate orders.
2. **Paytm dashboard**: confirm the website name for web (often the same as
   the app's), that per-order callback URLs are allowed, and allow the
   backend's HTTPS host and the site's domain.
3. **Admin**: show the App / Web column on Payments.
4. **Staging test**: build the site with `VITE_WEB_PAYMENTS=true` against a
   backend on Paytm staging; pay a booking advance, a final payment, a
   course and a subscription; check webhook, reconcile, admin and a refund;
   re-test the app's checkout.
5. **Production**: set `VITE_WEB_PAYMENTS=true` in Vercel (Production) and
   redeploy. To turn it off again, remove it and redeploy.

## Not the same as the app

- Studio location: the app drops a pin on a map; the site uses the browser's
  location ("Use my current location").
- Reel upload: MP4 only, up to 100 MB, no in-browser compression; the
  thumbnail is a frame grabbed from the video.
- Saved addresses live in this browser (the app keeps them on the phone —
  there's no address list on the backend).
- No push notifications; the notification settings control the app's alerts.

## Left out for now

**Push notifications.** The website shows notifications in its own list,
but doesn't send browser push alerts. To add them:

- Firebase Cloud Messaging for the web: a Web Push certificate (VAPID key)
  from Firebase console → Project settings → Cloud Messaging, as a new
  `VITE_FIREBASE_VAPID_KEY` setting, and a service worker file
  (`firebase-messaging-sw.js`) in `public/`.
- A permission prompt the customer chooses to open (never on page load).
- **Backend:** today it stores Expo push tokens from the app
  (`POST /users/me/push-token`) and sends through Expo. Browser tokens are
  FCM tokens: the backend would need to store them as a separate kind of
  token and send them with `firebase-admin` messaging, honouring the same
  notification preferences.
- iPhones only allow web push for sites added to the Home Screen (iOS 16.4
  or newer).

**Studio map.** The app lets artists drop a pin on a map for their studio;
the website uses "Use my current location" instead. To add the map:

- A Google Maps JavaScript API key in `VITE_GOOGLE_MAPS_KEY`, restricted to
  the site's domain (HTTP referrers), with the Maps JavaScript API (and
  Places, for address search) enabled and billing on the Google Cloud
  project. A free OpenStreetMap/Leaflet map is an alternative with no key.
- A map-and-pin component on the Studio & location step and on Edit
  studio. **No backend change**: it already accepts `latitude` and
  `longitude`.

## Search engines and sharing

- **Public pages** — `/`, `/beauty-artists`, `/learn`, `/services`,
  `/for-artists`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`,
  `/refund-policy` (list: `src/content/publicPages.ts`) — each have their own
  title, description, canonical link and Open Graph / Twitter tags.
  `/beauty-artists/:id` and `/learn/:id` are public, read-only artist and
  course pages built from the public API, with titles and descriptions from
  the artist's or course's own data. Booking and buying stay in the app.
- **Structured data** (`src/content/structuredData.ts`): Organization +
  WebSite on Home, Course on course pages, Person with their services on
  artist pages. No ratings or reviews.
- **noindex** on every signed-in page, sign-in, payments and the 404 page.
- **Build** (`npm run build`):
  1. `prebuild` — `scripts/generate-sitemap.mjs` writes `public/sitemap.xml`
     (public pages + every artist and course from `VITE_API_URL`) and
     `public/robots.txt` (signed-in areas disallowed). If the API can't be
     reached it lists the public pages only; it never fails the build.
  2. TypeScript check and the normal Vite build.
  3. `prerender` — the public pages are built for Node
     (`src/prerender/entry.tsx`) and rendered to real HTML
     (`scripts/prerender.mjs`): `dist/index.html` and
     `dist/<page>/index.html`, each with its own head tags. The plain app
     shell goes to `dist/spa.html`, which `vercel.json` serves for every
     other path. A page that fails to render falls back to the shell; the
     build still succeeds. Artist and course detail pages are not
     prerendered (they render in the browser).
- Canonical host: `VITE_SITE_URL`, default `https://juvi.annalia.beauty`.
- Icons: `favicon.ico` (16/32/48), `favicon-16.png`, `favicon-32.png`,
  `apple-touch-icon.png` (180), and `icons/` for `manifest.webmanifest`
  (192, 512, maskable 512), made from `assets/images/logo.png`. Share image:
  `assets/images/og-juvi.jpg` (1200×630).

## Deploying (Vercel)

`vercel.json` builds with `npm run build`, serves `dist/`, and sends every
path to `index.html` (client-side routing), with long caching for hashed
files. Set the `VITE_*` settings in the Vercel project's Environment
Variables.

Outside this folder the site also needs:

1. **Firebase** (project used by the app): add a Web app if there isn't one
   (its config goes in the `VITE_FIREBASE_*` settings); add the site's
   domain under Authentication → Settings → Authorized domains; if the web
   API key has HTTP-referrer restrictions, add the site's domain there.
2. **Storage bucket CORS**: photo, Aadhaar, portfolio and reel uploads go
   straight from the browser to the bucket with signed URLs, so the bucket
   must allow `PUT` from the site's origin with the `Content-Type` header.
3. **Backend**: no change needed for what's live — CORS is already open and
   the site uses the same endpoints as the app.
4. **Google Maps key** (optional): only names the browser's location on Home.
5. **Paytm**: see Payments above.
