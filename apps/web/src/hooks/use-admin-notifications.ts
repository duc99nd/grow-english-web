'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Types
export interface NotificationTemplate {
  id: string;
  type: string;
  title: string;
  titleVi: string;
  body: string;
  bodyVi: string;
  icon: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBroadcast {
  id: string;
  title: string;
  titleVi: string;
  body: string;
  bodyVi: string;
  icon: string | null;
  url: string | null;
  targetAll: boolean;
  targetUserIds: string[];
  scheduledAt: string | null;
  sentAt: string | null;
  status: 'pending' | 'sent' | 'cancelled';
  sentCount: number;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

// API functions
async function fetchTemplates(): Promise<NotificationTemplate[]> {
  const response = await fetch('/api/admin/notification-templates', {
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to fetch templates');
  return response.json();
}

async function updateTemplate(
  type: string,
  data: Partial<NotificationTemplate>
): Promise<NotificationTemplate> {
  const response = await fetch(`/api/admin/notification-templates/${type}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update template');
  return response.json();
}

async function fetchBroadcasts(params?: {
  skip?: number;
  take?: number;
  status?: string;
}): Promise<{
  broadcasts: AdminBroadcast[];
  total: number;
}> {
  const searchParams = new URLSearchParams();
  if (params?.skip) searchParams.set('skip', params.skip.toString());
  if (params?.take) searchParams.set('take', params.take.toString());
  if (params?.status) searchParams.set('status', params.status);

  const response = await fetch(`/api/admin/notifications?${searchParams}`, {
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to fetch broadcasts');
  return response.json();
}

async function createBroadcast(data: {
  title: string;
  titleVi: string;
  body: string;
  bodyVi: string;
  icon?: string;
  url?: string;
  targetAll?: boolean;
  targetUserIds?: string[];
  scheduledAt?: string;
}): Promise<AdminBroadcast> {
  const response = await fetch('/api/admin/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to create broadcast');
  return response.json();
}

async function updateBroadcast(id: string, data: Partial<AdminBroadcast>): Promise<AdminBroadcast> {
  const response = await fetch(`/api/admin/notifications/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update broadcast');
  return response.json();
}

async function deleteBroadcast(id: string): Promise<{ success: boolean }> {
  const response = await fetch(`/api/admin/notifications/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to delete broadcast');
  return response.json();
}

async function sendBroadcast(id: string): Promise<{ success: boolean; sentCount: number }> {
  const response = await fetch(`/api/admin/notifications/${id}/send`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to send broadcast');
  return response.json();
}

async function cancelBroadcast(id: string): Promise<{ success: boolean }> {
  const response = await fetch(`/api/admin/notifications/${id}/cancel`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Failed to cancel broadcast');
  return response.json();
}

// Hooks

/**
 * Fetch all notification templates
 */
export function useNotificationTemplates() {
  return useQuery({
    queryKey: ['admin', 'notification-templates'],
    queryFn: fetchTemplates,
  });
}

/**
 * Update a notification template
 */
export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ type, data }: { type: string; data: Partial<NotificationTemplate> }) =>
      updateTemplate(type, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'notification-templates'] });
    },
  });
}

/**
 * Fetch broadcasts with pagination
 */
export function useBroadcasts(params?: { skip?: number; take?: number; status?: string }) {
  return useQuery({
    queryKey: ['admin', 'broadcasts', params],
    queryFn: () => fetchBroadcasts(params),
  });
}

/**
 * Create a new broadcast
 */
export function useCreateBroadcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBroadcast,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'broadcasts'] });
    },
  });
}

/**
 * Update a broadcast
 */
export function useUpdateBroadcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminBroadcast> }) =>
      updateBroadcast(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'broadcasts'] });
    },
  });
}

/**
 * Delete a broadcast
 */
export function useDeleteBroadcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBroadcast,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'broadcasts'] });
    },
  });
}

/**
 * Send a broadcast immediately
 */
export function useSendBroadcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendBroadcast,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'broadcasts'] });
    },
  });
}

/**
 * Cancel a scheduled broadcast
 */
export function useCancelBroadcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBroadcast,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'broadcasts'] });
    },
  });
}
