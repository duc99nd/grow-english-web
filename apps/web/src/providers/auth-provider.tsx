'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useEffect } from 'react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    // Just call checkAuth - Zustand handles hydration automatically with localStorage
    checkAuth();
  }, [checkAuth]);

  return <>{children}</>;
}
