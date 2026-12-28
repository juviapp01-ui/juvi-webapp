// Final payment received in cash — the artist-side money rules. Kept
// byte-identical in the app (frontend) and the website (web).
//
// Mirrors the server (backend utils/earnings.js, utils/artistBalance.js):
// for a booking whose final payment the artist took in cash, their balance
// gets their earning minus the cash already in their hands, which equals
// advance − commission. That CAN be negative: then the artist owes JUVI the
// difference, and it is taken from their next earnings (dues are auto-netted;
// a withdrawal only comes from a positive balance).

// The balance change for one cash booking. null when the earning isn't known.
export function cashWalletCredit(artistEarning: number | null, cashCollected: number): number | null {
  if (artistEarning === null) return null;
  if (!(cashCollected > 0)) return artistEarning;
  return Math.round((artistEarning - cashCollected) * 100) / 100;
}

// The confirm-dialog / detail sentence for that change.
export function cashCreditSentence(
  credit: number | null,
  artistEarning: number | null,
  cashCollected: number,
  formatPrice: (n: number) => string
): string {
  if (credit === null || artistEarning === null) return '';
  const why = `your ${formatPrice(artistEarning)} earning minus the ${formatPrice(cashCollected)} cash you already have`;
  if (credit < 0) {
    return `You'll owe JUVI ${formatPrice(-credit)}: ${why}. It will be taken from your next earnings.`;
  }
  return `Your wallet gets ${formatPrice(credit)}: ${why}.`;
}

// What the artist owes JUVI right now, from GET /wallet. 0 for an older
// server that doesn't send it (the field is additive).
export function owedToJuviFrom(summary: { owedToJuvi?: number | null } | null | undefined): number {
  const owed = Number(summary?.owedToJuvi ?? 0);
  return Number.isFinite(owed) && owed > 0 ? Math.round(owed * 100) / 100 : 0;
}

// The wallet banner, shown only when the balance is negative.
export function duesBannerText(owed: number, formatPrice: (n: number) => string): string | null {
  return owed > 0 ? `You owe JUVI ${formatPrice(owed)} – it will be taken from your next earnings.` : null;
}
