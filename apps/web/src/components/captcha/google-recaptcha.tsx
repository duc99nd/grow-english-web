'use client';

import { useEffect, useState } from 'react';
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from 'react-google-recaptcha-v3';

interface GoogleReCaptchaProps {
  onVerify: (token: string) => void;
  siteKey: string;
}

export function GoogleReCaptcha({ onVerify, siteKey }: GoogleReCaptchaProps) {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleVerify = async () => {
    if (!executeRecaptcha) {
      console.error('Recaptcha not loaded');
      return;
    }

    try {
      const token = await executeRecaptcha('login');
      onVerify(token);
    } catch (error) {
      console.error('Recaptcha error:', error);
    }
  };

  return (
    <GoogleReCaptchaProvider reCaptchaKey={siteKey}>
      {isLoaded ? (
        <button type="button" onClick={handleVerify} aria-label="Verify reCAPTCHA" />
      ) : (
        <div className="h-12 bg-gray-100 animate-pulse rounded" />
      )}
    </GoogleReCaptchaProvider>
  );
}

export function GoogleReCaptchaProviderWrapper({ children }: { children: React.ReactNode }) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';

  return <GoogleReCaptchaProvider reCaptchaKey={siteKey}>{children}</GoogleReCaptchaProvider>;
}
