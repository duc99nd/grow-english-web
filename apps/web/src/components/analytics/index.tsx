'use client';

import { GTMNoScript, GTMScript } from '@/lib/analytics/gtm';
import { CookieConsentBanner } from './cookie-consent';
import { PageViewTracker } from './page-view-tracker';

export function Analytics() {
  return (
    <>
      <GTMNoScript />
      <GTMScript />
      <PageViewTracker />
      <CookieConsentBanner />
    </>
  );
}
