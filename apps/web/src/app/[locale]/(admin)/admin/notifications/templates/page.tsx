'use client';

import { PermissionGuard } from '@/components/admin/permission-guard';
import {
  type NotificationTemplate,
  useNotificationTemplates,
  useUpdateTemplate,
} from '@/hooks/use-admin-notifications';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Switch,
  Textarea,
} from '@english-learning/ui';
import { Edit, FileText, Loader2, RefreshCw, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export default function NotificationTemplatesPage() {
  const t = useTranslations('admin');
  const { data: templates, isLoading, refetch } = useNotificationTemplates();
  const { mutate: updateTemplate, isPending: isSaving } = useUpdateTemplate();

  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    titleVi: '',
    body: '',
    bodyVi: '',
    icon: '',
    isActive: true,
  });

  const handleEdit = (template: NotificationTemplate) => {
    setEditingTemplate(template);
    setFormData({
      title: template.title,
      titleVi: template.titleVi,
      body: template.body,
      bodyVi: template.bodyVi,
      icon: template.icon || '',
      isActive: template.isActive,
    });
  };

  const handleSave = () => {
    if (!editingTemplate) return;

    updateTemplate(
      { type: editingTemplate.type, data: formData },
      {
        onSuccess: () => {
          setEditingTemplate(null);
        },
      }
    );
  };

  const getTemplateIcon = (type: string) => {
    const icons: Record<string, string> = {
      streak_reminder: '🔥',
      quest_reminder: '🎯',
      welcome: '👋',
      level_up: '⬆️',
      achievement: '🏆',
      admin_broadcast: '📢',
    };
    return icons[type] || '📧';
  };

  return (
    <PermissionGuard
      required="system:settings"
      fallback={<div className="p-4 text-center">{t('common.accessDenied')}</div>}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Notification Templates</h1>
            <p className="text-muted-foreground">
              Manage notification content in English and Vietnamese
            </p>
          </div>
          <Button onClick={() => refetch()} variant="outline" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : templates?.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No templates found</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {templates?.map((template) => (
              <Card key={template.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getTemplateIcon(template.type)}</span>
                      <div>
                        <CardTitle className="text-lg">{template.type}</CardTitle>
                        <CardDescription className="text-xs">
                          {template.isActive ? (
                            <Badge variant="default" className="mt-1">
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="mt-1">
                              Inactive
                            </Badge>
                          )}
                        </CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(template)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">English</p>
                    <p className="font-medium text-sm">{template.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{template.body}</p>
                  </div>
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground mb-1">Tiếng Việt</p>
                    <p className="font-medium text-sm">{template.titleVi}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{template.bodyVi}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Template: {editingTemplate?.type}</DialogTitle>
              <DialogDescription>Update notification content for both languages</DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="is-active">Active</Label>
                <Switch
                  id="is-active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, isActive: checked }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="icon">Icon (emoji)</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData((prev) => ({ ...prev, icon: e.target.value }))}
                  placeholder="🔔"
                  className="w-20"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">🇺🇸 English</h4>
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="body">Body</Label>
                    <Textarea
                      id="body"
                      value={formData.body}
                      onChange={(e) => setFormData((prev) => ({ ...prev, body: e.target.value }))}
                      rows={4}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">🇻🇳 Tiếng Việt</h4>
                  <div className="space-y-2">
                    <Label htmlFor="titleVi">Tiêu đề</Label>
                    <Input
                      id="titleVi"
                      value={formData.titleVi}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, titleVi: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bodyVi">Nội dung</Label>
                    <Textarea
                      id="bodyVi"
                      value={formData.bodyVi}
                      onChange={(e) => setFormData((prev) => ({ ...prev, bodyVi: e.target.value }))}
                      rows={4}
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingTemplate(null)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGuard>
  );
}
