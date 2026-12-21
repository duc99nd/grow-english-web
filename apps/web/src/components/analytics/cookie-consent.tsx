'use client';

import {
  ANALYTICS_ONLY_CONSENT,
  type ConsentState,
  FULL_CONSENT,
  updateConsent,
} from '@/lib/analytics';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';

const COOKIE_NAME = 'analytics_consent';
const CONSENT_DURATION_DAYS = 365;

type ConsentChoice = 'all' | 'analytics-only' | 'denied' | null;

export function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    const consent = Cookies.get(COOKIE_NAME) as ConsentChoice;
    if (!consent) {
      setIsVisible(true);
    } else {
      applyConsent(consent);
    }
    setIsInitialLoad(false);
  }, []);

  const applyConsent = (choice: ConsentChoice) => {
    let consentState: ConsentState;

    switch (choice) {
      case 'all':
        consentState = FULL_CONSENT;
        break;
      case 'analytics-only':
        consentState = ANALYTICS_ONLY_CONSENT;
        break;
      default:
        consentState = {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        };
        break;
    }

    if (choice) {
      Cookies.set(COOKIE_NAME, choice, {
        expires: CONSENT_DURATION_DAYS,
        sameSite: 'lax',
        path: '/',
        secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
      });
    }
    updateConsent(consentState);
  };

  const handleAcceptAll = () => {
    applyConsent('all');
    setIsVisible(false);
  };

  const handleAcceptAnalytics = () => {
    applyConsent('analytics-only');
    setIsVisible(false);
  };

  const handleDeny = () => {
    applyConsent('denied');
    setIsVisible(false);
  };

  if (isInitialLoad || !isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
            We use cookies to improve your experience and analyze traffic. Choose which cookies you
            allow us to use.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 sm:shrink-0">
            <button
              type="button"
              onClick={handleDeny}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              Deny
            </button>
            <button
              type="button"
              onClick={handleAcceptAnalytics}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Accept All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
