'use client';

import { useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function AuthCallbackPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const accessToken = searchParams.get('access_token');
    const refreshToken = searchParams.get('refresh_token');
    const errorParam = searchParams.get('error');

    if (errorParam) {
      setError(errorParam);
      toast.error(t('social.error'));
      return;
    }

    if (accessToken && refreshToken) {
      // Fetch user profile with the access token
      const fetchProfile = async () => {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
          const response = await fetch(`${apiUrl}/api/auth/profile`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          if (!response.ok) {
            throw new Error('Failed to fetch profile');
          }

          const user = await response.json();
          setUser(user, accessToken, refreshToken);
          toast.success(t('login.success'));
          router.push('/dashboard');
        } catch (_err) {
          setError('Failed to complete login');
          toast.error(t('social.error'));
        }
      };

      fetchProfile();
    } else {
      setError('Missing authentication tokens');
    }
  }, [searchParams, setUser, router, t]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">
            {t('social.errorTitle') || 'Authentication Failed'}
          </h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button
            type="button"
            onClick={() => router.push('/login')}
            className="text-primary hover:underline"
          >
            {t('social.backToLogin') || 'Back to Login'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
        <p className="text-muted-foreground">{t('social.processing') || 'Completing login...'}</p>
      </div>
    </div>
  );
}
