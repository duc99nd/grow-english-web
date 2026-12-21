'use client';

import { PermissionGuard } from '@/components/admin/permission-guard';
import {
  type AdminBroadcast,
  useBroadcasts,
  useCancelBroadcast,
  useCreateBroadcast,
  useDeleteBroadcast,
  useSendBroadcast,
  useUpdateBroadcast,
} from '@/hooks/use-admin-notifications';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@english-learning/ui';
import {
  Ban,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const DEFAULT_FORM = {
  title: '',
  titleVi: '',
  body: '',
  bodyVi: '',
  icon: '📢',
  url: '',
  targetAll: true,
  scheduledAt: '',
};

export default function BroadcastsPage() {
  const t = useTranslations('admin');
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const { data, isLoading, refetch } = useBroadcasts({
    skip: page * 10,
    take: 10,
    status: statusFilter || undefined,
  });
  const { mutate: createBroadcast, isPending: isCreating } = useCreateBroadcast();
  const { mutate: updateBroadcast, isPending: isUpdating } = useUpdateBroadcast();
  const { mutate: deleteBroadcast, isPending: isDeleting } = useDeleteBroadcast();
  const { mutate: sendBroadcast, isPending: isSending } = useSendBroadcast();
  const { mutate: cancelBroadcast, isPending: isCancelling } = useCancelBroadcast();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingBroadcast, setEditingBroadcast] = useState<AdminBroadcast | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<AdminBroadcast | null>(null);
  const [sendConfirm, setSendConfirm] = useState<AdminBroadcast | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState<AdminBroadcast | null>(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const handleCreate = () => {
    setFormData(DEFAULT_FORM);
    setCreateDialogOpen(true);
  };

  const handleEdit = (broadcast: AdminBroadcast) => {
    setEditingBroadcast(broadcast);
    setFormData({
      title: broadcast.title,
      titleVi: broadcast.titleVi,
      body: broadcast.body,
      bodyVi: broadcast.bodyVi,
      icon: broadcast.icon || '📢',
      url: broadcast.url || '',
      targetAll: broadcast.targetAll,
      scheduledAt: broadcast.scheduledAt
        ? new Date(broadcast.scheduledAt).toISOString().slice(0, 16)
        : '',
    });
  };

  const handleSaveCreate = () => {
    createBroadcast(
      {
        ...formData,
        scheduledAt: formData.scheduledAt || undefined,
      },
      {
        onSuccess: () => {
          setCreateDialogOpen(false);
          setFormData(DEFAULT_FORM);
        },
      }
    );
  };

  const handleSaveEdit = () => {
    if (!editingBroadcast) return;
    updateBroadcast(
      {
        id: editingBroadcast.id,
        data: {
          ...formData,
          scheduledAt: formData.scheduledAt || undefined,
        },
      },
      {
        onSuccess: () => {
          setEditingBroadcast(null);
        },
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="default">Sent</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleString();
  };

  const totalPages = Math.ceil((data?.total || 0) / 10);

  return (
    <PermissionGuard
      required="system:settings"
      fallback={<div className="p-4 text-center">{t('common.accessDenied')}</div>}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Broadcast Notifications</h1>
            <p className="text-muted-foreground">Send announcements to all or specific users</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => refetch()} variant="outline" size="icon">
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              New Broadcast
            </Button>
          </div>
        </div>

        {/* Filter tabs */}
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : data?.broadcasts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No broadcasts found</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {data?.broadcasts.map((broadcast) => (
              <Card key={broadcast.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl">{broadcast.icon || '📢'}</span>
                        <h3 className="font-semibold">{broadcast.title}</h3>
                        {getStatusBadge(broadcast.status)}
                        {broadcast.targetAll ? (
                          <Badge variant="outline" className="gap-1">
                            <Users className="h-3 w-3" /> All Users
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <Users className="h-3 w-3" /> {broadcast.targetUserIds.length} Users
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{broadcast.body}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        {broadcast.scheduledAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Scheduled: {formatDate(broadcast.scheduledAt)}
                          </span>
                        )}
                        {broadcast.sentAt && (
                          <span className="flex items-center gap-1">
                            <Send className="h-3 w-3" />
                            Sent: {formatDate(broadcast.sentAt)} ({broadcast.sentCount} users)
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {broadcast.status === 'pending' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(broadcast)}
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSendConfirm(broadcast)}
                            title="Send Now"
                          >
                            <Send className="h-4 w-4 text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCancelConfirm(broadcast)}
                            title="Cancel"
                          >
                            <Ban className="h-4 w-4 text-orange-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirm(broadcast)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {page + 1} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog
          open={createDialogOpen || !!editingBroadcast}
          onOpenChange={(open) => {
            if (!open) {
              setCreateDialogOpen(false);
              setEditingBroadcast(null);
            }
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBroadcast ? 'Edit Broadcast' : 'New Broadcast'}</DialogTitle>
              <DialogDescription>
                Create a notification in both English and Vietnamese
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="icon">Icon</Label>
                  <Input
                    id="icon"
                    value={formData.icon}
                    onChange={(e) => setFormData((prev) => ({ ...prev, icon: e.target.value }))}
                    className="w-20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">URL (optional)</Label>
                  <Input
                    id="url"
                    value={formData.url}
                    onChange={(e) => setFormData((prev) => ({ ...prev, url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Schedule (optional)</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, scheduledAt: e.target.value }))
                  }
                />
                <p className="text-xs text-muted-foreground">Leave empty to send manually</p>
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
              <Button
                variant="outline"
                onClick={() => {
                  setCreateDialogOpen(false);
                  setEditingBroadcast(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={editingBroadcast ? handleSaveEdit : handleSaveCreate}
                disabled={isCreating || isUpdating || !formData.title || !formData.titleVi}
              >
                {(isCreating || isUpdating) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingBroadcast ? 'Save Changes' : 'Create Broadcast'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Send Confirmation */}
        <AlertDialog open={!!sendConfirm} onOpenChange={(open) => !open && setSendConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Send Broadcast Now?</AlertDialogTitle>
              <AlertDialogDescription>
                This will send "{sendConfirm?.title}" to all eligible users immediately.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (sendConfirm) {
                    sendBroadcast(sendConfirm.id, { onSuccess: () => setSendConfirm(null) });
                  }
                }}
                disabled={isSending}
              >
                {isSending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Send Now
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Cancel Confirmation */}
        <AlertDialog
          open={!!cancelConfirm}
          onOpenChange={(open) => !open && setCancelConfirm(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Broadcast?</AlertDialogTitle>
              <AlertDialogDescription>
                This will cancel the scheduled broadcast. It cannot be sent after cancellation.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (cancelConfirm) {
                    cancelBroadcast(cancelConfirm.id, { onSuccess: () => setCancelConfirm(null) });
                  }
                }}
                disabled={isCancelling}
              >
                {isCancelling && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Cancel Broadcast
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Confirmation */}
        <AlertDialog
          open={!!deleteConfirm}
          onOpenChange={(open) => !open && setDeleteConfirm(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Broadcast?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The broadcast will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deleteConfirm) {
                    deleteBroadcast(deleteConfirm.id, { onSuccess: () => setDeleteConfirm(null) });
                  }
                }}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PermissionGuard>
  );
}
