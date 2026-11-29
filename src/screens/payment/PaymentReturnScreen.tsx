import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { sheet } from '@/lib/rn';
import { Button, Icon, Spinner, Text, View } from '@/components/ui';
import { coursesApi, paymentsApi, subscriptionApi } from '@/api';
import { clearPendingCheckout, readPendingCheckout, type PendingCheckout } from '@/lib/paytmCheckout';
import { formatPrice } from '@/utils/format';

// Where the customer lands after Paytm (the backend's web return route sends
// them here with ?orderId=…). Nothing on this page trusts the URL: it asks
// the backend, which asks Paytm.
//   Booking:      POST /payments/verify, then poll GET /payments/status.
//   Course:       poll the course until the purchase shows (no verify call
//                 exists for courses; the webhook/reconcile settle it).
//   Subscription: POST /subscription/confirm until it resolves.

type Outcome = 'checking' | 'paid' | 'failed' | 'slow' | 'unknown';

const POLL_MS = 3000;
const GIVE_UP_MS = 90 * 1000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function settleBooking(p: PendingCheckout, alive: () => boolean): Promise<Outcome> {
  const v = await paymentsApi.verify(p.orderId).then((r) => r.data).catch(() => null);
  if (v?.status === 'PAID') return 'paid';
  if (v && v.status !== 'PENDING' && v.success === false && v.status !== 'CONFLICT') return 'failed';
  if (!p.bookingId) return 'unknown';
  const t0 = Date.now();
  while (alive() && Date.now() - t0 < GIVE_UP_MS) {
    const s = await paymentsApi.status(p.bookingId).then((r) => r.data).catch(() => null);
    if (s && (p.stage === 'FINAL' ? s.finalPaid : s.advancePaid)) return 'paid';
    await sleep(POLL_MS);
  }
  return 'slow';
}

async function settleCourse(p: PendingCheckout, alive: () => boolean): Promise<Outcome> {
  if (!p.courseId) return 'unknown';
  const t0 = Date.now();
  while (alive() && Date.now() - t0 < GIVE_UP_MS) {
    const c = await coursesApi.getById(p.courseId).then((r) => r.data).catch(() => null);
    if (c?.purchased) return 'paid';
    await sleep(POLL_MS);
  }
  return 'slow';
}

async function settleSubscription(p: PendingCheckout, alive: () => boolean): Promise<Outcome> {
  const t0 = Date.now();
  while (alive() && Date.now() - t0 < GIVE_UP_MS) {
    const r = await subscriptionApi.confirm(p.orderId).then((x) => x.data).catch(() => null);
    if (r?.status === 'SUCCESS') return 'paid';
    if (r?.status === 'FAILED') return 'failed';
    await sleep(POLL_MS);
  }
  return 'slow';
}

export function PaymentReturnScreen() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const orderId = params.get('orderId') || params.get('ORDERID');
  const [pending] = useState(() => readPendingCheckout(orderId));
  const [outcome, setOutcome] = useState<Outcome>(pending ? 'checking' : 'unknown');
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    if (!pending) return;
    const alive = () => aliveRef.current;
    const run = pending.kind === 'booking' ? settleBooking : pending.kind === 'course' ? settleCourse : settleSubscription;
    run(pending, alive).then((o) => {
      if (!alive()) return;
      setOutcome(o);
      if (o === 'paid' || o === 'failed') clearPendingCheckout();
      qc.invalidateQueries();
    });
    return () => {
      aliveRef.current = false;
    };
  }, [pending, qc]);

  const next = () => {
    if (!pending) return navigate('/home', { replace: true });
    if (pending.kind === 'booking' && pending.bookingId) return navigate(`/bookings/${pending.bookingId}`, { replace: true });
    if (pending.kind === 'course' && pending.courseId) return navigate(`/courses/${pending.courseId}`, { replace: true });
    return navigate('/partner/subscription', { replace: true });
  };
  const nextLabel = pending?.kind === 'course' ? 'Go to the course' : pending?.kind === 'subscription' ? 'See your plan' : 'See your booking';

  const view = {
    checking: { icon: null, title: 'Confirming your payment…', body: 'This usually takes a few seconds. Please keep this page open.' },
    paid: { icon: 'checkmark-circle' as const, title: 'Payment successful', body: pending?.amount ? `${formatPrice(pending.amount)} received. Thank you!` : 'Thank you!' },
    failed: { icon: 'close-circle' as const, title: 'Payment didn’t go through', body: 'Nothing was charged for this attempt. You can try again.' },
    slow: { icon: 'time-outline' as const, title: 'Still confirming', body: 'Paytm hasn’t confirmed this payment yet. If money left your account it will show here within a few minutes — you don’t need to pay again.' },
    unknown: { icon: 'help-circle-outline' as const, title: 'We couldn’t find this payment', body: 'If you paid, it will show on your booking or course within a few minutes.' },
  }[outcome];

  return (
    <View style={styles.safe}>
      <View style={styles.body} role="status" aria-live="polite">
        <View style={styles.iconWrap}>
          {view.icon ? <Icon name={view.icon} size={40} color={outcome === 'paid' ? '#2E7D32' : outcome === 'failed' ? '#ba1a1a' : '#884952'} /> : <Spinner size="large" />}
        </View>
        <Text style={styles.title}>{view.title}</Text>
        <Text style={styles.message}>{view.body}</Text>
        {outcome !== 'checking' && (
          <View style={{ width: '100%', maxWidth: 300, gap: 10, marginTop: 8 }}>
            <Button title={pending ? nextLabel : 'Go home'} onPress={next} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = sheet({
  safe: { flex: 1, minHeight: '100vh', backgroundColor: '#fff8f5' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 64, gap: 10 },
  iconWrap: { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(136, 73, 82, 0.06)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: '#1e1b18', textAlign: 'center' },
  message: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 14.5, color: '#857374', textAlign: 'center', lineHeight: 21, maxWidth: 340 },
});
