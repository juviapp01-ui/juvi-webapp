import { useEffect } from 'react';
import { ENV } from '@/config/env';

// "/app": one link for posters, Instagram bios and WhatsApp. Opens the App
// Store on iPhone/iPad, Google Play on Android, and the landing page's app
// section anywhere else.
export default function AppRedirect() {
  useEffect(() => {
    const ua = navigator.userAgent || '';
    // iPadOS 13+ reports itself as a Mac; touch support tells them apart.
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const target = isIOS ? ENV.APP_STORE_URL : isAndroid ? ENV.PLAY_STORE_URL : '/#app';
    window.location.replace(target);
  }, []);

  return (
    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', textAlign: 'center', padding: '40vh 24px 0', color: '#524344' }}>
      Opening the JUVI app… <a href="/#app" style={{ color: '#884952' }}>Continue</a>
    </p>
  );
}
