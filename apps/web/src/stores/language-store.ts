'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Locale = 'en' | 'vi';

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      locale: 'vi',
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: 'language-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Selector hook
export const useLocale = () => useLanguageStore((state) => state.locale);
