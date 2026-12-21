import { useAuthStore } from '@/stores/auth-store';

const API_PREFIX = '/api';

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(cb: (token: string | null) => void) {
  refreshSubscribers.push(cb);
}

function onTokenRefreshed(token: string | null) {
  for (const cb of refreshSubscribers) {
    cb(token);
  }
  refreshSubscribers = [];
}

async function internalFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const { accessToken, refreshTokenAction } = useAuthStore.getState();

  // Add CSRF token to all non-GET requests
  let csrfToken: string | undefined;
  if (typeof document !== 'undefined') {
    csrfToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('_csrf='))
      ?.split('=')[1];
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  // Add authorization header if authenticated
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  // Add CSRF token for state-changing requests
  if (options.method && !['GET', 'HEAD', 'OPTIONS'].includes(options.method)) {
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
  }

  const response = await fetch(`${API_PREFIX}${url}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Handle 401 unauthorized
  if (response.status === 401 && refreshTokenAction) {
    if (!isRefreshing) {
      isRefreshing = true;

      try {
        const success = await refreshTokenAction();
        isRefreshing = false;

        if (success) {
          // Get fresh state after refresh
          const newToken = useAuthStore.getState().accessToken;
          onTokenRefreshed(newToken);
        } else {
          onTokenRefreshed(null);
          return response;
        }
      } catch (_error) {
        isRefreshing = false;
        onTokenRefreshed(null);
        return response;
      }
    }

    // Wait for token refresh
    return new Promise((resolve) => {
      subscribeTokenRefresh((token) => {
        if (token) {
          const retryHeaders: Record<string, string> = {
            Authorization: `Bearer ${token}`,
          };

          if (options.headers) {
            Object.assign(retryHeaders, options.headers);
          }

          resolve(
            fetch(`${API_PREFIX}${url}`, {
              ...options,
              headers: retryHeaders,
              credentials: 'include',
            })
          );
        } else {
          resolve(response);
        }
      });
    });
  }

  return response;
}

export async function apiFetch<T = unknown>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await internalFetch(url, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.status}`);
  }

  // Return parsed JSON or null if empty
  const text = await response.text();
  return text ? JSON.parse(text) : ({} as T);
}
