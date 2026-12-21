'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useCallback, useEffect, useState } from 'react';

interface OnboardingState {
  isCompleted: boolean;
  isRunning: boolean;
  stepIndex: number;
  isLoading: boolean;
  isReplay: boolean; // True when replaying from settings (non-blocking)
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Hook to manage onboarding tour state
 * Syncs completion status with database API
 */
export function useOnboarding() {
  const { accessToken, isAuthenticated } = useAuthStore();
  const [state, setState] = useState<OnboardingState>({
    isCompleted: true, // Default to true to prevent flash
    isRunning: false,
    stepIndex: 0,
    isLoading: true,
    isReplay: false,
  });

  // Fetch onboarding status from API
  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      setState((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    const fetchStatus = async () => {
      try {
        const response = await fetch(`${API_BASE}/users/me/onboarding`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const isCompleted = data.hasCompleted;

          setState((prev) => ({
            ...prev,
            isCompleted,
            isLoading: false,
            // Auto-start if not completed (blocking mode)
            isRunning: !isCompleted,
          }));
        } else {
          setState((prev) => ({ ...prev, isLoading: false }));
        }
      } catch {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    fetchStatus();
  }, [isAuthenticated, accessToken]);

  // Complete the onboarding tour (save to DB)
  const completeTour = useCallback(async () => {
    if (!accessToken) return;

    setState((prev) => ({
      ...prev,
      isCompleted: true,
      isRunning: false,
      isReplay: false,
    }));

    try {
      await fetch(`${API_BASE}/users/me/onboarding/complete`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
    } catch {
      // Silent fail - UI already updated
    }
  }, [accessToken]);

  // Reset onboarding for replay (non-blocking mode)
  const resetTour = useCallback(async () => {
    if (!accessToken) return;

    // Reset in DB
    try {
      await fetch(`${API_BASE}/users/me/onboarding/reset`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
    } catch {
      // Continue anyway
    }

    // Start tour in replay mode (non-blocking)
    setState({
      isCompleted: false,
      isRunning: true,
      stepIndex: 0,
      isLoading: false,
      isReplay: true, // Non-blocking when replaying
    });
  }, [accessToken]);

  // Update step index
  const setStepIndex = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      stepIndex: index,
    }));
  }, []);

  // Handle Joyride callback
  const handleJoyrideCallback = useCallback(
    (data: { action: string; index: number; status: string; type: string }) => {
      const { action, index, status, type } = data;

      // Update step index on step change
      if (type === 'step:after') {
        setStepIndex(index + 1);
      }

      // Handle completion
      if (status === 'finished') {
        completeTour();
      }

      // Handle skip (only allowed in replay mode)
      if (status === 'skipped' && state.isReplay) {
        completeTour();
      }

      // Handle close button (only in replay mode)
      if (action === 'close' && state.isReplay) {
        completeTour();
      }
    },
    [setStepIndex, completeTour, state.isReplay]
  );

  return {
    ...state,
    completeTour,
    resetTour,
    setStepIndex,
    handleJoyrideCallback,
  };
}
