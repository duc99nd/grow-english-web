'use client';

import { useCallback, useEffect, useRef } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Sound types for the app
export type SoundType =
  // Quiz / Games
  | 'correct'
  | 'incorrect'
  | 'countdown'
  | 'gameStart'
  | 'gameEnd'
  | 'victory'
  | 'defeat'
  | 'tick'
  | 'timeWarning'
  // UI Interactions
  | 'click'
  | 'hover'
  | 'success'
  | 'error'
  | 'notification'
  | 'pop'
  // Achievements / Rewards
  | 'levelUp'
  | 'achievement'
  | 'coinCollect'
  | 'streakComplete'
  // Vocabulary / Flashcards
  | 'flipCard'
  | 'swipeLeft'
  | 'swipeRight'
  | 'reveal';

// Sound URLs (using free sounds - replace with actual assets)
const SOUND_URLS: Record<SoundType, string> = {
  // Quiz sounds
  correct: '/sounds/correct.mp3',
  incorrect: '/sounds/incorrect.mp3',
  countdown: '/sounds/countdown.mp3',
  gameStart: '/sounds/game-start.mp3',
  gameEnd: '/sounds/game-end.mp3',
  victory: '/sounds/victory.mp3',
  defeat: '/sounds/defeat.mp3',
  tick: '/sounds/tick.mp3',
  timeWarning: '/sounds/time-warning.mp3',
  // UI
  click: '/sounds/click.mp3',
  hover: '/sounds/hover.mp3',
  success: '/sounds/success.mp3',
  error: '/sounds/error.mp3',
  notification: '/sounds/notification.mp3',
  pop: '/sounds/pop.mp3',
  // Achievements
  levelUp: '/sounds/level-up.mp3',
  achievement: '/sounds/achievement.mp3',
  coinCollect: '/sounds/coin.mp3',
  streakComplete: '/sounds/streak.mp3',
  // Flashcards
  flipCard: '/sounds/flip.mp3',
  swipeLeft: '/sounds/swipe-left.mp3',
  swipeRight: '/sounds/swipe-right.mp3',
  reveal: '/sounds/reveal.mp3',
};

// Sound settings store
interface SoundSettings {
  enabled: boolean;
  volume: number;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
}

export const useSoundSettings = create<SoundSettings>()(
  persist(
    (set) => ({
      enabled: true,
      volume: 0.5,
      setEnabled: (enabled) => set({ enabled }),
      setVolume: (volume) => set({ volume }),
    }),
    {
      name: 'sound-settings',
    }
  )
);

// Audio cache
const audioCache = new Map<SoundType, HTMLAudioElement>();

// Preload sounds
export function preloadSounds(sounds: SoundType[]) {
  if (typeof window === 'undefined') return;

  for (const sound of sounds) {
    if (!audioCache.has(sound)) {
      const audio = new Audio(SOUND_URLS[sound]);
      audio.preload = 'auto';
      audioCache.set(sound, audio);
    }
  }
}

// Main sound hook
export function useSound() {
  const { enabled, volume } = useSoundSettings();
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize audio context on first interaction
  useEffect(() => {
    const initAudioContext = () => {
      if (!audioContextRef.current && typeof window !== 'undefined') {
        audioContextRef.current = new (
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        )();
      }
    };

    // Resume audio context on user interaction
    const handleInteraction = () => {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      initAudioContext();
    };

    window.addEventListener('click', handleInteraction, { once: true });
    window.addEventListener('touchstart', handleInteraction, { once: true });

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, []);

  // Play sound function
  const play = useCallback(
    (sound: SoundType, options?: { volume?: number; playbackRate?: number }) => {
      if (!enabled || typeof window === 'undefined') return;

      try {
        // Get or create audio element
        let audio = audioCache.get(sound);
        if (!audio) {
          audio = new Audio(SOUND_URLS[sound]);
          audioCache.set(sound, audio);
        }

        // Clone for overlapping sounds
        const clone = audio.cloneNode() as HTMLAudioElement;
        clone.volume = Math.min(1, Math.max(0, (options?.volume ?? 1) * volume));
        clone.playbackRate = options?.playbackRate ?? 1;

        // Play
        clone.play().catch(() => {
          // Ignore autoplay errors
        });

        // Cleanup after playing
        clone.onended = () => {
          clone.remove();
        };
      } catch {
        // Silent fail for sound errors
      }
    },
    [enabled, volume]
  );

  // Play multiple sounds in sequence
  const playSequence = useCallback(
    async (sounds: SoundType[], delay = 200) => {
      for (const sound of sounds) {
        play(sound);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    },
    [play]
  );

  return {
    play,
    playSequence,
    enabled,
    volume,
  };
}

// Convenience hooks for common sound patterns
export function useGameSounds() {
  const { play, playSequence } = useSound();

  return {
    playCorrect: () => play('correct'),
    playIncorrect: () => play('incorrect'),
    playCountdown: () => play('countdown'),
    playGameStart: () => playSequence(['countdown', 'gameStart'], 1000),
    playGameEnd: () => play('gameEnd'),
    playVictory: () => playSequence(['gameEnd', 'victory'], 500),
    playDefeat: () => play('defeat'),
    playTick: () => play('tick', { volume: 0.3 }),
    playTimeWarning: () => play('timeWarning'),
  };
}

export function useUISounds() {
  const { play } = useSound();

  return {
    playClick: () => play('click', { volume: 0.2 }),
    playHover: () => play('hover', { volume: 0.1 }),
    playSuccess: () => play('success'),
    playError: () => play('error'),
    playNotification: () => play('notification'),
    playPop: () => play('pop', { volume: 0.3 }),
  };
}

export function useAchievementSounds() {
  const { play, playSequence } = useSound();

  return {
    playLevelUp: () => playSequence(['pop', 'levelUp'], 100),
    playAchievement: () => play('achievement'),
    playCoinCollect: () => play('coinCollect', { volume: 0.4 }),
    playStreakComplete: () => play('streakComplete'),
  };
}

export function useFlashcardSounds() {
  const { play } = useSound();

  return {
    playFlip: () => play('flipCard', { volume: 0.3 }),
    playSwipeLeft: () => play('swipeLeft', { volume: 0.3 }),
    playSwipeRight: () => play('swipeRight', { volume: 0.3 }),
    playReveal: () => play('reveal', { volume: 0.4 }),
  };
}
