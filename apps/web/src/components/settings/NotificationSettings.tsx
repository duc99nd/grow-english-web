'use client';

import {
  type NotificationPreferences,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from '@/hooks/use-notification-preferences';
import { useOnboarding } from '@/hooks/use-onboarding';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Separator,
  Switch,
} from '@english-learning/ui';
import { Bell, BellOff, Loader2, MessageSquare, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Preference toggle component
function PreferenceToggle({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
  icon: Icon,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        )}
        <div className="space-y-0.5">
          <Label className="text-sm font-medium">{label}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </div>
  );
}

export function NotificationSettings() {
  const t = useTranslations('settings');
  const { isSupported, isSubscribed, permission, isLoading, error, toggle } =
    usePushNotifications();
  const { resetTour } = useOnboarding();

  // Notification preferences
  const { data: preferences, isLoading: isLoadingPrefs } = useNotificationPreferences();
  const { mutate: updatePreferences, isPending: isUpdating } = useUpdateNotificationPreferences();

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean) => {
    updatePreferences({ [key]: value });
  };

  const isPrefsDisabled = isLoadingPrefs || isUpdating;

  return (
    <div className="space-y-6">
      {/* Push Notifications Card */}
      {!isSupported ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BellOff className="h-5 w-5" />
              {t('notifications.title')}
            </CardTitle>
            <CardDescription>{t('notifications.notSupported')}</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {t('notifications.title')}
            </CardTitle>
            <CardDescription>{t('notifications.description')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Main toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="push-toggle">{t('notifications.enablePush')}</Label>
                <p className="text-sm text-muted-foreground">
                  {isSubscribed ? t('notifications.enabledDesc') : t('notifications.disabledDesc')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Switch
                  id="push-toggle"
                  checked={isSubscribed}
                  onCheckedChange={toggle}
                  disabled={isLoading || permission === 'denied'}
                />
              </div>
            </div>

            {/* Permission blocked warning */}
            {permission === 'denied' && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                {t('notifications.blocked')}
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Test notification button */}
            {isSubscribed && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('🎉 Test Notification', {
                      body: 'Push notifications are working!',
                      icon: '/favicon.svg',
                    });
                  }
                }}
              >
                {t('notifications.testButton')}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Notification Types Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            {t('notifications.preferences.typesTitle')}
          </CardTitle>
          <CardDescription>{t('notifications.preferences.typesDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          <PreferenceToggle
            label={t('notifications.preferences.streakReminder')}
            description={t('notifications.preferences.streakReminderDesc')}
            checked={preferences?.notifyStreakReminder ?? true}
            onCheckedChange={(checked) => handlePreferenceChange('notifyStreakReminder', checked)}
            disabled={isPrefsDisabled}
            icon={Zap}
          />
          <Separator />
          <PreferenceToggle
            label={t('notifications.preferences.questReminder')}
            description={t('notifications.preferences.questReminderDesc')}
            checked={preferences?.notifyQuestReminder ?? true}
            onCheckedChange={(checked) => handlePreferenceChange('notifyQuestReminder', checked)}
            disabled={isPrefsDisabled}
          />
          <Separator />
          <PreferenceToggle
            label={t('notifications.preferences.adminBroadcast')}
            description={t('notifications.preferences.adminBroadcastDesc')}
            checked={preferences?.notifyAdminBroadcast ?? true}
            onCheckedChange={(checked) => handlePreferenceChange('notifyAdminBroadcast', checked)}
            disabled={isPrefsDisabled}
            icon={MessageSquare}
          />
        </CardContent>
      </Card>

      {/* Notification Channels Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            {t('notifications.preferences.channelsTitle')}
          </CardTitle>
          <CardDescription>{t('notifications.preferences.channelsDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          <PreferenceToggle
            label={t('notifications.preferences.byPush')}
            description={t('notifications.preferences.byPushDesc')}
            checked={preferences?.notifyByPush ?? true}
            onCheckedChange={(checked) => handlePreferenceChange('notifyByPush', checked)}
            disabled={isPrefsDisabled}
          />
          <Separator />
          <PreferenceToggle
            label={t('notifications.preferences.byInApp')}
            description={t('notifications.preferences.byInAppDesc')}
            checked={preferences?.notifyInApp ?? true}
            onCheckedChange={(checked) => handlePreferenceChange('notifyInApp', checked)}
            disabled={isPrefsDisabled}
          />
        </CardContent>
      </Card>

      {/* Replay Onboarding Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            {t('onboarding.title')}
          </CardTitle>
          <CardDescription>{t('onboarding.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={resetTour}>
            {t('onboarding.replayButton')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
