'use client';

import { getOnboardingSteps } from '@/config/onboarding-steps';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import type { CallBackProps } from 'react-joyride';

// Dynamic import to avoid SSR issues
const Joyride = dynamic(() => import('react-joyride'), { ssr: false });

interface OnboardingTourProps {
  children: React.ReactNode;
}

/**
 * Onboarding tour wrapper component
 * - Blocking mode for first-time users (no skip)
 * - Non-blocking mode when replaying from settings
 */
export function OnboardingTour({ children }: OnboardingTourProps) {
  const locale = useLocale();
  const { isRunning, isLoading, stepIndex, isReplay, handleJoyrideCallback } = useOnboarding();

  const steps = getOnboardingSteps(locale);

  // Type-safe callback handler
  const onCallback = (data: CallBackProps) => {
    handleJoyrideCallback({
      action: data.action,
      index: data.index,
      status: data.status,
      type: data.type,
    });
  };

  // Don't render until loaded
  if (isLoading) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      <Joyride
        steps={steps}
        run={isRunning}
        stepIndex={stepIndex}
        callback={onCallback}
        continuous
        showProgress
        showSkipButton={isReplay} // Only show skip in replay mode
        hideCloseButton={!isReplay} // Hide close button in blocking mode
        scrollToFirstStep
        disableOverlayClose={!isReplay} // Can't click overlay to close in blocking mode
        disableCloseOnEsc={!isReplay} // Can't ESC to close in blocking mode
        spotlightClicks
        styles={{
          options: {
            arrowColor: 'hsl(var(--background))',
            backgroundColor: 'hsl(var(--background))',
            overlayColor: 'rgba(0, 0, 0, 0.7)', // Darker overlay for blocking effect
            primaryColor: 'hsl(var(--primary))',
            textColor: 'hsl(var(--foreground))',
            zIndex: 10000,
          },
          overlay: {
            // Full blocking overlay
            cursor: isReplay ? 'pointer' : 'not-allowed',
          },
          tooltip: {
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          },
          tooltipContainer: {
            textAlign: 'left',
          },
          tooltipTitle: {
            fontSize: '18px',
            fontWeight: 600,
            marginBottom: '8px',
          },
          tooltipContent: {
            fontSize: '14px',
            lineHeight: 1.6,
          },
          buttonNext: {
            backgroundColor: 'hsl(var(--primary))',
            borderRadius: '8px',
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 500,
          },
          buttonBack: {
            color: 'hsl(var(--muted-foreground))',
            marginRight: '8px',
          },
          buttonSkip: {
            color: 'hsl(var(--muted-foreground))',
            display: isReplay ? 'block' : 'none', // Double-hide skip
          },
        }}
        locale={{
          back: locale === 'vi' ? 'Quay lại' : 'Back',
          close: locale === 'vi' ? 'Đóng' : 'Close',
          last: locale === 'vi' ? 'Bắt đầu học!' : "Let's go!",
          next: locale === 'vi' ? 'Tiếp theo' : 'Next',
          open: locale === 'vi' ? 'Mở' : 'Open',
          skip: locale === 'vi' ? 'Bỏ qua' : 'Skip',
        }}
      />
    </>
  );
}
