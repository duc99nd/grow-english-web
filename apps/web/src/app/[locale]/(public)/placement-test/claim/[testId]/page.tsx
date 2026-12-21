'use client';

import { Loader2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ClaimResultPage() {
  const router = useRouter();
  const params = useParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Syncing your result...');

  useEffect(() => {
    const claimResult = async () => {
      // Small delay to ensure auth cookies are ready if coming from redirect
      await new Promise((r) => setTimeout(r, 1000));

      const testId = params.testId as string;
      if (!testId) {
        setStatus('error');
        setMessage('Invalid test ID');
        return;
      }

      try {
        const response = await fetch(`/api/placement-test/${testId}/claim`, {
          method: 'POST',
        });

        if (response.ok) {
          setStatus('success');
          setMessage('Result synced successfully! Redirecting...');
          // Clear local storage as we claimed it
          localStorage.removeItem('placementTestId');
          // Redirect to result page
          setTimeout(() => {
            router.push('/placement-test/start'); // Or a dedicated result page if we had one. Start page handles showing result if completed.
          }, 1500);
        } else {
          const data = await response.json();
          // If already claimed, that's fine too
          if (data.message?.includes('already claimed')) {
            setStatus('success');
            setMessage('Result already synced. Redirecting...');
            localStorage.removeItem('placementTestId');
            setTimeout(() => {
              router.push('/placement-test/start');
            }, 1500);
            return;
          }
          throw new Error(data.message || 'Failed to claim result');
        }
      } catch (error) {
        console.error(error);
        setStatus('error');
        setMessage(
          'Could not sync result. It might have been claimed already or you need to log in.'
        );

        // If 401, redirect to login?
        // But we assume we are here after login.
        setTimeout(() => {
          router.push('/dashboard');
        }, 3000);
      }
    };

    claimResult();
  }, [params.testId, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
      {status === 'loading' && (
        <>
          <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
          <h2 className="text-xl font-semibold">{message}</h2>
        </>
      )}
      {status === 'success' && (
        <>
          <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-green-700">{message}</h2>
        </>
      )}
      {status === 'error' && (
        <>
          <div className="h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-red-700">{message}</h2>
        </>
      )}
    </div>
  );
}
