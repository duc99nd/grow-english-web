'use client';

import confetti from 'canvas-confetti';
import { useCallback, useEffect } from 'react';

interface SuccessConfettiProps {
  trigger: boolean;
  onComplete?: () => void;
  intensity?: 'light' | 'medium' | 'heavy';
}

export function useConfetti() {
  const fireConfetti = useCallback((intensity: 'light' | 'medium' | 'heavy' = 'medium') => {
    const configs = {
      light: { particleCount: 50, spread: 60 },
      medium: { particleCount: 100, spread: 100 },
      heavy: { particleCount: 200, spread: 160 },
    };

    const config = configs[intensity];

    // Center burst
    confetti({
      particleCount: config.particleCount,
      spread: config.spread,
      origin: { y: 0.6 },
      colors: ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7'],
    });

    // Side bursts for heavy
    if (intensity === 'heavy') {
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#22c55e', '#3b82f6', '#f59e0b'],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#22c55e', '#3b82f6', '#f59e0b'],
        });
      }, 200);
    }
  }, []);

  const fireEmoji = useCallback((emoji = '🎉') => {
    const scalar = 2;
    const shape = confetti.shapeFromText({ text: emoji, scalar });

    confetti({
      shapes: [shape],
      scalar,
      particleCount: 30,
      spread: 60,
      origin: { y: 0.6 },
    });
  }, []);

  const fireStreakCelebration = useCallback((streakDays: number) => {
    // Fire emoji for streak
    const scalar = 3;
    const shape = confetti.shapeFromText({ text: '🔥', scalar });

    confetti({
      shapes: [shape],
      scalar,
      particleCount: 20 + Math.min(streakDays * 2, 50),
      spread: 80,
      origin: { y: 0.6 },
    });

    // Gold particles
    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#d97706'],
      });
    }, 200);
  }, []);

  const fireLevelUp = useCallback(() => {
    // Star confetti
    const scalar = 2;
    const star = confetti.shapeFromText({ text: '⭐', scalar });

    confetti({
      shapes: [star],
      scalar,
      particleCount: 50,
      spread: 120,
      origin: { y: 0.5 },
    });

    // Rainbow confetti
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 180,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'],
      });
    }, 300);
  }, []);

  return {
    fireConfetti,
    fireEmoji,
    fireStreakCelebration,
    fireLevelUp,
  };
}

export function SuccessConfetti({
  trigger,
  onComplete,
  intensity = 'medium',
}: SuccessConfettiProps) {
  const { fireConfetti } = useConfetti();

  useEffect(() => {
    if (trigger) {
      fireConfetti(intensity);
      onComplete?.();
    }
  }, [trigger, intensity, fireConfetti, onComplete]);

  return null;
}
