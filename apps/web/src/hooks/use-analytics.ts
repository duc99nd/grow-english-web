import { trackEvent } from '@/lib/analytics';
import { useEffect } from 'react';

export function useAnalytics() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.dataLayer) {
      window.dataLayer = [];
    }
  }, []);

  const trackPageView = (pagePath: string, pageTitle?: string) => {
    trackEvent('page_view', {
      page_path: pagePath,
      page_title: pageTitle || document?.title,
    });
  };

  const trackRegistration = (userId: string, method: 'email' | 'google' | 'facebook') => {
    trackEvent('user_registration', {
      user_id: userId,
      registration_method: method,
    });
  };

  const trackLessonStart = (lessonId: string, lessonName: string) => {
    trackEvent('lesson_start', {
      lesson_id: lessonId,
      lesson_name: lessonName,
    });
  };

  const trackLessonComplete = (
    lessonId: string,
    lessonName: string,
    score: number,
    duration: number
  ) => {
    trackEvent('lesson_complete', {
      lesson_id: lessonId,
      lesson_name: lessonName,
      score,
      duration_seconds: duration,
    });
  };

  const trackPurchase = (
    value: number,
    currency: string,
    transactionId: string,
    itemId?: string
  ) => {
    trackEvent('purchase', {
      transaction_id: transactionId,
      value,
      currency,
      item_id: itemId,
    });
  };

  const trackCustomEvent = (eventName: string, parameters?: Record<string, unknown>) => {
    trackEvent(eventName, parameters);
  };

  return {
    trackPageView,
    trackRegistration,
    trackLessonStart,
    trackLessonComplete,
    trackPurchase,
    trackCustomEvent,
  };
}
