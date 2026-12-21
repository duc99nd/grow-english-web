import { create } from 'zustand';

interface CaptchaState {
  token: string | null;
  setToken: (token: string | null) => void;
  clearToken: () => void;
}

export const useCaptchaStore = create<CaptchaState>((set) => ({
  token: null,
  setToken: (token) => set({ token }),
  clearToken: () => set({ token: null }),
}));
