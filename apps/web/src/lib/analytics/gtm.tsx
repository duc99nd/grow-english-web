import { GoogleTagManager } from '@next/third-parties/google';
import type { AnalyticsEvent, ConsentState } from './events';

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

if (typeof window !== 'undefined') {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    ((...args) => {
      window.dataLayer?.push(args);
    });
}

export function pushToDataLayer(event: AnalyticsEvent) {
  if (typeof window === 'undefined') return;
  window.dataLayer?.push(event);
}

export function updateConsent(consent: ConsentState) {
  if (typeof window === 'undefined' || !window.gtag) return;
  window.gtag('consent', 'update', consent);
}

export function trackEvent(eventName: string, parameters?: Record<string, unknown>) {
  pushToDataLayer({
    event: eventName,
    eventParameters: parameters,
  });
}

export function GTMScript() {
  if (!GTM_ID) {
    return null;
  }

  return <GoogleTagManager gtmId={GTM_ID} />;
}

export function GTMNoScript() {
  if (!GTM_ID) {
    return null;
  }

  return (
    <noscript>
      <iframe
        title="Google Tag Manager"
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: 'none', visibility: 'hidden' }}
      />
    </noscript>
  );
}
