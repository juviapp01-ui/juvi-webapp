// Minimum booking notice, as the app and website show it (same file in both). The server
// (backend/src/utils/leadTime.js) is the authority: it already leaves these
// times out of the slot list and refuses them with a 400. This copy only
// hides a time that slipped inside the window while the list sat open (it
// refreshes every 30s) and decides when to show the "4 hours notice" note.
// Keep MIN_BOOKING_LEAD_MINUTES equal to the server's.
//
// Everything compares UTC instants (epoch ms), so the phone's time zone
// doesn't matter; only "which India day is this" uses the +05:30 offset.

export const MIN_BOOKING_LEAD_MINUTES = 240;
export const LEAD_TIME_NOTE = 'Bookings need at least 4 hours notice';
export const LEAD_TIME_MESSAGE = 'Bookings need at least 4 hours notice. Please choose a later time.';

const MINUTE_MS = 60 * 1000;
const IST_OFFSET_MS = 330 * MINUTE_MS;

/** The earliest start (epoch ms) that can be booked right now. Exactly this is allowed. */
export const earliestBookable = (now: number = Date.now()): number => now + MIN_BOOKING_LEAD_MINUTES * MINUTE_MS;

/** True when a start time is inside the notice window (or isn't a time at all). */
export const isTooSoon = (startTime: string | Date, now: number = Date.now()): boolean => {
  const t = new Date(startTime).getTime();
  return !Number.isFinite(t) || t < earliestBookable(now);
};

/** The slots that can still be booked. */
export const bookableSlots = <T extends { startTime: string }>(slots: T[] | undefined, now: number = Date.now()): T[] =>
  (slots ?? []).filter((s) => !isTooSoon(s.startTime, now));

/** India calendar day (YYYY-MM-DD) of an instant. */
export const istDateKey = (instant: number): string => new Date(instant + IST_OFFSET_MS).toISOString().slice(0, 10);

/**
 * Whether the notice window reaches into this India day (YYYY-MM-DD) — today,
 * and tomorrow too late in the evening (at 21:00 nothing before 01:00
 * tomorrow can be booked). That's when the picker shows the note.
 */
export const noticeAffectsDay = (date: string | null | undefined, now: number = Date.now()): boolean =>
  !!date && date <= istDateKey(earliestBookable(now));

/** The server's "too soon" refusal (HTTP 400, code LEAD_TIME). */
export const isLeadTimeError = (error: unknown): boolean => {
  const response = (error as { response?: { status?: number; data?: { code?: string } } } | null)?.response;
  return response?.status === 400 && response?.data?.code === 'LEAD_TIME';
};
