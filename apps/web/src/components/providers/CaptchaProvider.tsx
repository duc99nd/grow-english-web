'use client';

import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

export function CaptchaProvider({ children }: { children: React.ReactNode }) {
  // Use environment variable or fallback to a test key/empty string
  // Note: Functionality will be limited without a valid real key
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={recaptchaKey}
      scriptProps={{
        async: false,
        defer: false,
        appendTo: 'head',
        nonce: undefined,
      }}
    >
      {children}
    </GoogleReCaptchaProvider>
  );
}
