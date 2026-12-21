'use client';

import { Button, Input, Label, Switch, Textarea } from '@english-learning/ui';
import { Globe, Save, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export default function SettingsPage() {
  const t = useTranslations('admin');
  const [settings, setSettings] = useState({
    siteName: 'GrowEnglish',
    siteDescription: 'Free English Learning Platform',
    contactEmail: 'support@example.com',
    enableRegistration: true,
    enableNotifications: true,
    maintenanceMode: false,
  });

  const handleSave = () => {
    // In production, would save to API
    alert('Settings saved!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('settings.title')}</h1>
          <p className="text-muted-foreground">{t('settings.general')}</p>
        </div>
        <Button className="gap-2" onClick={handleSave}>
          <Save className="h-4 w-4" /> {t('common.saveChanges')}
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-card rounded-xl border p-6">
          <div className="flex items-center gap-2 mb-6">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">{t('settings.general')}</h2>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Site Name</Label>
              <Input
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Site Description</Label>
              <Textarea
                value={settings.siteDescription}
                onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Email</Label>
              <Input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-card rounded-xl border p-6">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">{t('settings.security')}</h2>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Allow Registration</p>
                <p className="text-sm text-muted-foreground">Enable new user sign-ups</p>
              </div>
              <Switch
                checked={settings.enableRegistration}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableRegistration: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{t('settings.notifications')}</p>
                <p className="text-sm text-muted-foreground">Send system notifications</p>
              </div>
              <Switch
                checked={settings.enableNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableNotifications: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Maintenance Mode</p>
                <p className="text-sm text-muted-foreground">Temporarily disable site access</p>
              </div>
              <Switch
                checked={settings.maintenanceMode}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, maintenanceMode: checked })
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
