import { cookies } from 'next/headers';

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<unknown> {
  const cookieStore = await cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}${url}`,
    {
      ...options,
      headers,
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}
