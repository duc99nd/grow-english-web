'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Socket, io } from 'socket.io-client';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

interface NotificationsResponse {
  notifications: Notification[];
  total: number;
  unreadCount: number;
  hasMore: boolean;
}

interface UseNotificationsOptions {
  autoConnect?: boolean;
  onNewNotification?: (notification: Notification) => void;
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const { autoConnect = true, onNewNotification } = options;
  const { accessToken, user, isAuthenticated } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Fetch notifications from API
  const fetchNotifications = useCallback(
    async (unreadOnly = false) => {
      if (!accessToken) return;

      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (unreadOnly) params.set('unreadOnly', 'true');
        params.set('limit', '20');

        const response = await fetch(`/api/notifications?${params}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (response.ok) {
          const data: NotificationsResponse = await response.json();
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setLoading(false);
      }
    },
    [accessToken]
  );

  // Fetch unread count only
  const fetchUnreadCount = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await fetch('/api/notifications/unread-count', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.count);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [accessToken]);

  // Mark single notification as read
  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (!accessToken) return;

      try {
        const response = await fetch(`/api/notifications/${notificationId}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (response.ok) {
          setNotifications((prev) =>
            prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
          );
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    },
    [accessToken]
  );

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, [accessToken]);

  // Delete notification
  const deleteNotification = useCallback(
    async (notificationId: string) => {
      if (!accessToken) return;

      try {
        const response = await fetch(`/api/notifications/${notificationId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (response.ok) {
          const notification = notifications.find((n) => n.id === notificationId);
          setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
          if (notification && !notification.read) {
            setUnreadCount((prev) => Math.max(0, prev - 1));
          }
        }
      } catch (error) {
        console.error('Failed to delete notification:', error);
      }
    },
    [accessToken, notifications]
  );

  // WebSocket connection
  useEffect(() => {
    if (!autoConnect || !isAuthenticated || !user) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

    const socket = io(`${wsUrl}/ws`, {
      auth: {
        accessToken,
        userId: user.id,
        userType: user.role,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      setConnected(true);
      console.info('Notifications WebSocket connected');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.info('Notifications WebSocket disconnected');
    });

    socket.on('notification', (notification: Notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      onNewNotification?.(notification);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [autoConnect, isAuthenticated, user, accessToken, onNewNotification]);

  // Initial fetch
  useEffect(() => {
    if (isAuthenticated && accessToken) {
      fetchNotifications();
    }
  }, [isAuthenticated, accessToken, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    connected,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
