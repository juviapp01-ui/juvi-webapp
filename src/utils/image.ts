// Same pass-through as the app (frontend/src/utils/image.ts): the backend
// serves one URL per image with no resize option yet, so this returns the URL
// unchanged. Kept so a future resize param only needs filling in here.
export function getSizedImageUri(uri: string, width: number): string;
export function getSizedImageUri(uri: string | undefined | null, width: number): string | undefined;
export function getSizedImageUri(uri: string | undefined | null, _width: number): string | undefined {
  return uri ?? undefined;
}

// Whether a browser can load this image address. Some stored photos are a
// phone's own file path (file:///data/user/0/…) saved by the app, which a
// browser refuses ("Not allowed to load local resource") — treat those as
// no photo so the usual placeholder shows instead of a broken image.
export const isWebImage = (url: string | null | undefined): url is string =>
  !!url && /^(https?:|data:image\/|blob:|\/)/i.test(url.trim());
