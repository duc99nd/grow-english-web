'use client';

import { useNotifications } from '@/hooks/use-notifications';
import { Link } from '@/i18n/routing';
import type { Notification } from '@/types/notification';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ScrollArea,
} from '@english-learning/ui';
import { Bell, BookOpen, Check, CheckCheck, Flame, Medal, Trash2, User, Zap } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const notificationIcons: Record<string, React.ReactNode> = {
  streak_reminder: <Flame className="h-4 w-4 text-orange-500" />,
  review_due: <BookOpen className="h-4 w-4 text-blue-500" />,
  achievement: <Medal className="h-4 w-4 text-yellow-500" />,
  course_complete: <Check className="h-4 w-4 text-green-500" />,
  level_up: <Zap className="h-4 w-4 text-purple-500" />,
  new_user: <User className="h-4 w-4 text-cyan-500" />,
  milestone: <Medal className="h-4 w-4 text-pink-500" />,
  info: <Bell className="h-4 w-4 text-gray-500" />,
  success: <Check className="h-4 w-4 text-green-500" />,
  warning: <Bell className="h-4 w-4 text-yellow-500" />,
  error: <Bell className="h-4 w-4 text-red-500" />,
};

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification } =
    useNotifications({
      onNewNotification: (notification) => {
        // Show toast for new notifications
        toast(notification.title, {
          description: notification.message,
          action: notification.link
            ? {
                label: 'View',
                onClick: () => {
                  if (notification.link) {
                    window.location.href = notification.link;
                  }
                },
              }
            : undefined,
        });
      },
    });

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-medium">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <span className="font-semibold">Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto py-1 px-2 text-xs"
              onClick={markAllAsRead}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-80">
          {loading ? (
            <div className="p-4 text-center text-muted-foreground">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="py-1">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-3 py-2 hover:bg-muted/50 cursor-pointer group ${
                    !notification.read ? 'bg-primary/5' : ''
                  }`}
                >
                  {notification.link ? (
                    <Link
                      href={notification.link}
                      onClick={() => handleNotificationClick(notification)}
                      className="block"
                    >
                      <NotificationItem notification={notification} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleNotificationClick(notification)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleNotificationClick(notification);
                        }
                      }}
                      className="w-full text-left"
                    >
                      <NotificationItem notification={notification} />
                    </button>
                  )}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">
                      {getRelativeTime(notification.createdAt)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <DropdownMenuSeparator />
        <div className="p-2">
          <Link href="/settings">
            <Button variant="ghost" size="sm" className="w-full">
              Notification Settings
            </Button>
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5">
        {notificationIcons[notification.type] || <Bell className="h-4 w-4 text-gray-500" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm line-clamp-1">{notification.title}</p>
        <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
      </div>
      {!notification.read && (
        <div className="flex-shrink-0">
          <div className="h-2 w-2 rounded-full bg-primary" />
        </div>
      )}
    </div>
  );
}
