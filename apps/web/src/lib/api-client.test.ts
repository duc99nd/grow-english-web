import { useAuthStore } from '@/stores/auth-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from './api-client';

describe('apiClient', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    document.cookie = '_csrf=test-csrf-token';
    useAuthStore.setState({
      accessToken: 'test-token',
      refreshToken: 'test-refresh-token',
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  });

  it('should add authorization header', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce(new Response(null, { status: 200 }));

    await apiFetch('/test');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/test'),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });

  it('should add CSRF token for POST requests', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce(new Response(null, { status: 200 }));

    await apiFetch('/test', { method: 'POST' });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-CSRF-Token': 'test-csrf-token',
        }),
      })
    );
  });

  it('should not add CSRF token for GET requests', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce(new Response(null, { status: 200 }));

    await apiFetch('/test', { method: 'GET' });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.not.objectContaining({ 'X-CSRF-Token': expect.anything() }),
      })
    );
  });
});
