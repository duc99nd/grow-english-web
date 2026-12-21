'use client';

import { useAuthStore, useHydration } from '@/stores/auth-store';
import { Loader2 } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useHydration();
  const { accessToken, isLoading: isAuthLoading, checkAuth } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Initialize auth state if needed (e.g. hydrate from storage)
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isAuthLoading) {
      if (!accessToken) {
        // Redirect to login preserving the return url
        const returnUrl = encodeURIComponent(pathname);
        router.push(`/login?returnUrl=${returnUrl}`);
      } else {
        setIsChecking(false);
      }
    }
  }, [accessToken, isAuthLoading, router, pathname]);

  if (!isHydrated || isAuthLoading || isChecking) {
    return (
      <div className="min-h-screen flex flex-col gap-2 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
