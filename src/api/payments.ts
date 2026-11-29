import { api } from './client';

// Payment calls shared with the app (frontend/src/api/payments.ts). Paying on
// the website only runs when the build turns VITE_WEB_PAYMENTS on (README →
// Payments); refunds are a backend call — the server decides eligibility and
// amount — so cancelling a booking paid in the app works here either way.
//
// Every order the website opens says platform "WEB", so the backend can tell
// website payments from app payments (and send the customer back to the
// site). The amount is always the server's, never sent from here.

export type PaymentStage = 'ADVANCE' | 'FINAL';

export interface CreateOrderResponse {
  success: boolean;
  orderId: string;
  txnToken: string;
  mid: string;
  checkoutHost?: string;
  amount: number;
  paymentType?: string;
  bookingId?: string;
  message?: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  bookingId: string;
  advancePaid: boolean;
  finalPaid: boolean;
  advanceAmount: number;
  remainingAmount: number;
}

export interface VerifyResponse {
  success: boolean;
  status: string; // PAID | PENDING | FAILED | CONFLICT | a Paytm status
  paymentType?: PaymentStage;
  amount?: number;
  bookingId?: string;
  message?: string;
}

export const WEB_PLATFORM = 'WEB' as const;

export interface RefundResponse {
  success: boolean;
  refunded?: number;
  pending?: boolean;
  message?: string;
}

export const paymentsApi = {
  // The backend picks the stage itself (advance until it's paid, then final).
  createOrder: (bookingId: string) =>
    api.post<CreateOrderResponse>('/payments/create-order', { bookingId, platform: WEB_PLATFORM }),
  verify: (orderId: string) => api.post<VerifyResponse>('/payments/verify', { orderId }),
  status: (bookingId: string) => api.get<PaymentStatusResponse>(`/payments/status/${bookingId}`),
  refund: (bookingId: string, stage: PaymentStage) => api.post<RefundResponse>(`/payments/${bookingId}/refund`, { stage }),
};
