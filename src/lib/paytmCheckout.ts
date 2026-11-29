import type { CreateOrderResponse, PaymentStage } from '@/api/payments';
import { persist } from '@/utils/storage';

// Website checkout: the same Paytm hosted page the app opens in a WebView,
// reached here with a full-page form POST. The backend creates the order and
// signs it (the merchant key never leaves the server); the browser only
// carries mid, orderId and txnToken to Paytm. After paying, Paytm returns the
// customer to the backend, which sends them to /payment/return.

// Only ever Paytm's own pages. The host comes from the backend's answer
// (it knows whether the order was made on staging or production) and is
// checked against this list — never taken from settings in the website.
const PAYTM_HOSTS = ['secure.paytmpayments.com', 'securestage.paytmpayments.com'];

export type CheckoutKind = 'booking' | 'course' | 'subscription';

// What /payment/return needs to finish up, remembered across the redirect.
// localStorage, not sessionStorage: a UPI app can bring the customer back in
// a new tab.
export interface PendingCheckout {
  kind: CheckoutKind;
  orderId: string;
  bookingId?: string;
  stage?: PaymentStage;
  courseId?: string;
  tier?: string;
  amount?: number;
  startedAt: number;
}

const KEY = 'pendingCheckout';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function readPendingCheckout(orderId?: string | null): PendingCheckout | null {
  const p = persist.get<PendingCheckout>(KEY);
  if (!p || Date.now() - p.startedAt > MAX_AGE_MS) return null;
  if (orderId && p.orderId !== orderId) return null;
  return p;
}

export function clearPendingCheckout() {
  persist.remove(KEY);
}

export class CheckoutError extends Error {}

export function startPaytmCheckout(order: Partial<CreateOrderResponse>, pending: Omit<PendingCheckout, 'orderId' | 'startedAt'>) {
  if (!order.mid || !order.orderId || !order.txnToken) {
    throw new CheckoutError('The payment could not be started. Please try again.');
  }
  if (!order.checkoutHost || !PAYTM_HOSTS.includes(order.checkoutHost)) {
    throw new CheckoutError('The payment server did not name a Paytm page to use. Please try again later.');
  }
  persist.set(KEY, { ...pending, orderId: order.orderId, amount: pending.amount ?? order.amount, startedAt: Date.now() } satisfies PendingCheckout);

  const action =
    `https://${order.checkoutHost}/theia/api/v1/showPaymentPage` +
    `?mid=${encodeURIComponent(order.mid)}&orderId=${encodeURIComponent(order.orderId)}`;
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;
  form.style.display = 'none';
  for (const [name, value] of Object.entries({ mid: order.mid, orderId: order.orderId, txnToken: order.txnToken })) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}
