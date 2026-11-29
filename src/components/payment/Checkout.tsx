import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sheet } from '@/lib/rn';
import { ENV } from '@/config/env';
import { BackHeader, Button, Icon, Text, View } from '@/components/ui';
import { PaymentStub } from '@/components/ui/PaymentStub';
import { CheckoutError } from '@/lib/paytmCheckout';
import { useUIStore } from '@/store/uiStore';
import { formatPrice } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

// The pay step every flow ends on (booking advance, remaining balance,
// course, subscription). With VITE_WEB_PAYMENTS off — the default — it is
// the clearly labelled placeholder. With it on, one button: `start` asks the
// backend for a Paytm order and leaves for Paytm's page (startPaytmCheckout).
export function CheckoutPanel({
  title,
  amount,
  what,
  start,
  onBack,
}: {
  title: string;
  amount?: number;
  what: string;
  start: () => Promise<void>;
  onBack?: () => void;
}) {
  const navigate = useNavigate();
  const showToast = useUIStore((s) => s.showToast);
  const [busy, setBusy] = useState(false);

  if (!ENV.WEB_PAYMENTS) return <PaymentStub title={title} amount={amount} what={what} onBack={onBack} />;

  const pay = async () => {
    setBusy(true);
    try {
      await start(); // on success the page is already leaving for Paytm
    } catch (e) {
      showToast(e instanceof CheckoutError ? e.message : getErrorMessage(e, 'Could not start the payment. Please try again.'), 'error');
      setBusy(false);
    }
  };

  return (
    <View style={styles.safe}>
      <BackHeader title={title} onBack={onBack ?? (() => navigate(-1))} />
      <View style={styles.body}>
        <View style={styles.iconWrap}>
          <Icon name="lock-closed-outline" size={34} color="#884952" />
        </View>
        {typeof amount === 'number' && <Text style={styles.amount}>{formatPrice(amount)}</Text>}
        <Text style={styles.what}>{what}</Text>
        <Text style={styles.message}>
          You'll pay on Paytm's secure page — UPI, card, net banking or wallet — and come straight back here.
        </Text>
        <View style={{ width: '100%', maxWidth: 300, gap: 10 }}>
          <Button title={busy ? 'Opening Paytm…' : `Pay ${typeof amount === 'number' ? formatPrice(amount) : ''} securely`} loading={busy} onPress={pay} />
          <Button title="Go back" variant="outline" disabled={busy} onPress={onBack ?? (() => navigate(-1))} />
        </View>
      </View>
    </View>
  );
}

const styles = sheet({
  safe: { flex: 1, minHeight: '100vh', backgroundColor: '#fff8f5' },
  body: { flex: 1, alignItems: 'center', paddingHorizontal: 28, paddingTop: 24, paddingBottom: 48, gap: 10 },
  iconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(136, 73, 82, 0.06)', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  amount: { fontFamily: 'BodoniModa_700Bold', fontSize: 32, color: '#1e1b18' },
  what: { fontFamily: 'HankenGrotesk_600SemiBold', fontSize: 15, color: '#1e1b18', textAlign: 'center' },
  message: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 14, color: '#857374', textAlign: 'center', lineHeight: 20, maxWidth: 320, marginBottom: 12 },
});
