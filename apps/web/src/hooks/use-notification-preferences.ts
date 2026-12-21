'use client';

import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface NotificationPreferences {
  // Notification types
  notifyStreakReminder: boolean;
  notifyQuestReminder: boolean;
  notifyAdminBroadcast: boolean;
  // Notification channels
  notifyByPush: boolean;
  notifyByEmail: boolean;
  notifyInApp: boolean;
}

type PreferenceKey = keyof NotificationPreferences;

/**
 * Hook to get user's notification preferences
 */
export function useNotificationPreferences() {
  return useQuery({
    queryKey: ['notificationPreferences'],
    queryFn: async (): Promise<NotificationPreferences> => {
      return apiFetch<NotificationPreferences>('/users/me/notification-preferences');
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook to update notification preferences
 */
export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      preferences: Partial<NotificationPreferences>
    ): Promise<{ success: boolean }> => {
      return apiFetch('/users/me/notification-preferences', {
        method: 'PUT',
        body: JSON.stringify(preferences),
      });
    },
    onMutate: async (newPreferences) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['notificationPreferences'] });

      // Snapshot the previous value
      const previousPreferences = queryClient.getQueryData<NotificationPreferences>([
        'notificationPreferences',
      ]);

      // Optimistically update to the new value
      if (previousPreferences) {
        queryClient.setQueryData<NotificationPreferences>(['notificationPreferences'], {
          ...previousPreferences,
          ...newPreferences,
        });
      }

      return { previousPreferences };
    },
    onError: (_err, _newPreferences, context) => {
      // Rollback on error
      if (context?.previousPreferences) {
        queryClient.setQueryData(['notificationPreferences'], context.previousPreferences);
      }
    },
    onSettled: () => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
    },
  });
}

/**
 * Combined hook for managing a single notification preference toggle
 */
export function useNotificationPreference(key: PreferenceKey) {
  const { data: preferences, isLoading } = useNotificationPreferences();
  const { mutate: updatePreferences, isPending } = useUpdateNotificationPreferences();

  const value = preferences?.[key] ?? false;

  const toggle = () => {
    updatePreferences({ [key]: !value });
  };

  return {
    value,
    toggle,
    isLoading: isLoading || isPending,
  };
}
