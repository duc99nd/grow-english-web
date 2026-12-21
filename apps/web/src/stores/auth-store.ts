'use client';

import { useEffect, useState } from 'react';

import Cookies from 'js-cookie';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role:
    | 'USER'
    | {
        id: string;
        name: string;
        permissions: string[];
      }
    | null; // Admin has object, User has 'USER' or null
  permissions?: string[]; // Custom overrides
  locale: 'EN' | 'VI';
  level?: string | null;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  login: (email: string, password: string, captchaToken?: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    name: string,
    captchaToken?: string
  ) => Promise<boolean>;
  refreshTokenAction: () => Promise<boolean>; // Renamed to avoid collision with property
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setUser: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
        });
      },

      refreshTokenAction: async () => {
        const { refreshToken: currentRefreshToken } = get();
        if (!currentRefreshToken) {
          return false;
        }

        try {
          const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: currentRefreshToken }),
            credentials: 'include',
          });

          if (!response.ok) {
            throw new Error('Refresh token expired');
          }

          const data = await response.json();
          set({
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
          });
          return true;
        } catch (_error) {
          set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
          return false;
        }
      },

      updateUser: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updates } });
        }
      },

      login: async (email, password, captchaToken) => {
        set({ isLoading: true, error: null });
        try {
          // Fetch CSRF token from API
          const csrfResponse = await fetch(`${API_URL}/api/common/csrf-token`, {
            credentials: 'include',
          });
          const { csrfToken } = await csrfResponse.json();

          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
          }

          const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ email, password, captchaToken }),
            credentials: 'include',
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
          }

          const data = await response.json();
          set({
            user: data.user,
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Login failed',
            isLoading: false,
          });
          return false;
        }
      },

      register: async (email, password, name, captchaToken) => {
        set({ isLoading: true, error: null });
        try {
          // Fetch CSRF token from API
          const csrfResponse = await fetch(`${API_URL}/api/common/csrf-token`, {
            credentials: 'include',
          });
          const { csrfToken } = await csrfResponse.json();

          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
          }

          const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ email, password, name, captchaToken }),
            credentials: 'include',
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Registration failed');
          }

          const data = await response.json();
          set({
            user: data.user,
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Registration failed',
            isLoading: false,
          });
          return false;
        }
      },

      checkAuth: async () => {
        const { accessToken } = get();
        if (!accessToken) {
          return;
        }

        try {
          const response = await fetch(`${API_URL}/api/auth/profile`, {
            headers: { Authorization: `Bearer ${accessToken}` },
            credentials: 'include',
          });

          if (response.ok) {
            const user = await response.json();
            set({ user, isAuthenticated: true });
          } else if (response.status === 401) {
            // Access token expired, try refresh
            const refreshSuccess = await get().refreshTokenAction();
            if (!refreshSuccess) {
              set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
            }
          }
        } catch {
          set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => ({
        getItem: (name) => Cookies.get(name) || null,
        setItem: (name, value) => {
          Cookies.set(name, value, {
            expires: 1, // 1 day
            sameSite: 'lax',
            path: '/',
            secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
          });
        },
        removeItem: (name) => Cookies.remove(name, { path: '/' }),
      })),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Hydration hook - prevents flash of unauthenticated content
export const useHydration = () => {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Mark as hydrated after client mount
    setHydrated(true);
  }, []);

  return hydrated;
};

// Selector hooks for common use cases
export const useUser = () => useAuthStore((state) => state.user);
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthLoading = () => useAuthStore((state) => state.isLoading);
