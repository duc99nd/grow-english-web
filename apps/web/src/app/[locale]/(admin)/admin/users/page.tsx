'use client';

import { PermissionGuard } from '@/components/admin/permission-guard';
import { useAuthStore } from '@/stores/auth-store';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from '@english-learning/ui';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Edit,
  Eye,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  level: string | null;
  createdAt: string;
  _count: {
    wordProgress: number;
    courseEnrollments: number;
  };
}

interface UserDetail extends User {
  wordProgress?: Array<{ box: number }>;
  courseEnrollments?: Array<{
    id: string;
    course: { title: string; slug: string };
    progress: number;
  }>;
  badges?: Array<{ badgeType: string; earnedAt: string }>;
}

interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function UsersManagement() {
  const t = useTranslations('admin');
  const { accessToken } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form
  const [editName, setEditName] = useState('');
  const [editLevel, setEditLevel] = useState('');

  const LEVEL_OPTIONS = [
    { value: 'all', label: t('users.allLevels') },
    { value: 'BEGINNER', label: t('levels.beginner') },
    { value: 'ELEMENTARY', label: t('levels.elementary') },
    { value: 'INTERMEDIATE', label: t('levels.intermediate') },
    { value: 'UPPER_INTERMEDIATE', label: t('levels.upperIntermediate') },
    { value: 'ADVANCED', label: t('levels.advanced') },
    { value: 'PROFICIENT', label: t('levels.proficient') },
  ];

  const EDIT_LEVEL_OPTIONS = LEVEL_OPTIONS.filter((o) => o.value !== 'all');

  const fetchUsers = useCallback(async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });

      if (searchQuery) params.set('search', searchQuery);
      if (levelFilter !== 'all') params.set('level', levelFilter);

      const response = await fetch(`/api/admin/users?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data: UsersResponse = await response.json();
      setUsers(data.users);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [accessToken, page, searchQuery, levelFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const fetchUserDetail = async (userId: string) => {
    if (!accessToken) return;

    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedUser(data);
      }
    } catch (err) {
      console.error('Failed to fetch user detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleViewUser = async (user: User) => {
    setSelectedUser(user);
    setDetailDialogOpen(true);
    await fetchUserDetail(user.id);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditName(user.name || '');
    setEditLevel(user.level || '');
    setEditDialogOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!accessToken || !selectedUser) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editName || undefined,
          level: editLevel || undefined,
        }),
      });

      if (response.ok) {
        setEditDialogOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to update user:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!accessToken || !selectedUser) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        setDeleteDialogOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to delete user:', err);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getLevelLabel = (level: string | null) => {
    if (!level) return t('users.notSet');
    return LEVEL_OPTIONS.find((o) => o.value === level)?.label || level;
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={fetchUsers} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('common.retry')}
        </Button>
      </div>
    );
  }

  return (
    <PermissionGuard
      required="users:read"
      fallback={<div className="p-4 text-center">{t('common.accessDenied')}</div>}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{t('users.title')}</h1>
            <p className="text-muted-foreground">
              {loading ? t('common.loading') : `${total} ${t('users.registeredUsers')}`}
            </p>
          </div>
          <Button onClick={fetchUsers} variant="outline" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {t('common.refresh')}
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('users.searchPlaceholder')}
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t('users.filterByLevel')} />
            </SelectTrigger>
            <SelectContent>
              {LEVEL_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="bg-card rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium">{t('users.user')}</th>
                <th className="text-left p-4 font-medium">{t('users.level')}</th>
                <th className="text-left p-4 font-medium">{t('users.activity')}</th>
                <th className="text-left p-4 font-medium">{t('users.joined')}</th>
                <th className="text-right p-4 font-medium">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }, (_, i) => `user-skeleton-${i}-${Date.now()}`).map(
                  (key) => (
                    <tr key={key} className="border-t">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="w-10 h-10 rounded-full" />
                          <div>
                            <Skeleton className="h-4 w-32 mb-1" />
                            <Skeleton className="h-3 w-40" />
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-6 w-16" />
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-4 w-20" />
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-8 w-24 ml-auto" />
                      </td>
                    </tr>
                  )
                )
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    {t('users.noUsers')}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-t hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-primary-foreground text-sm font-medium">
                          {getInitials(user.name)}
                        </div>
                        <div>
                          <p className="font-medium">{user.name || t('users.noName')}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline">{getLevelLabel(user.level)}</Badge>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      <div>
                        {user._count.wordProgress} {t('users.words')}
                      </div>
                      <div>
                        {user._count.courseEnrollments} {t('users.courses')}
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1">
                        <PermissionGuard required="users:read">
                          <Button
                            variant="ghost"
                            size="icon"
                            title={t('users.viewDetails')}
                            onClick={() => handleViewUser(user)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </PermissionGuard>
                        <PermissionGuard required="users:write">
                          <Button
                            variant="ghost"
                            size="icon"
                            title={t('users.editUser')}
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </PermissionGuard>
                        <PermissionGuard required="users:delete">
                          <Button
                            variant="ghost"
                            size="icon"
                            title={t('users.deleteUser')}
                            onClick={() => handleDeleteUser(user)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </PermissionGuard>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {t('common.page')} {page} {t('common.of')} {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" /> {t('common.previous')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('common.next')} <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* User Detail Dialog */}
        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t('users.userDetails')}</DialogTitle>
              <DialogDescription>{t('users.viewInfo')}</DialogDescription>
            </DialogHeader>
            {detailLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              selectedUser && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-primary-foreground text-xl font-medium">
                      {getInitials(selectedUser.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">
                        {selectedUser.name || t('users.noName')}
                      </p>
                      <p className="text-muted-foreground">{selectedUser.email}</p>
                      <Badge variant="outline" className="mt-1">
                        {getLevelLabel(selectedUser.level)}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-blue-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('users.wordsLearned')}</p>
                        <p className="font-semibold">{selectedUser._count?.wordProgress || 0}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-green-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {t('users.coursesEnrolled')}
                        </p>
                        <p className="font-semibold">
                          {selectedUser._count?.courseEnrollments || 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedUser.courseEnrollments && selectedUser.courseEnrollments.length > 0 && (
                    <div className="pt-4 border-t">
                      <p className="text-sm font-medium mb-2">{t('users.activeCourses')}</p>
                      <div className="space-y-2">
                        {selectedUser.courseEnrollments.slice(0, 3).map((enrollment) => (
                          <div
                            key={enrollment.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <span>{enrollment.course.title}</span>
                            <Badge variant="secondary">{enrollment.progress}%</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground pt-4 border-t">
                    {t('users.memberSince')} {formatDate(selectedUser.createdAt)}
                  </div>
                </div>
              )
            )}
          </DialogContent>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('users.editUserTitle')}</DialogTitle>
              <DialogDescription>{t('users.updateInfo')}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">{t('users.name')}</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder={t('users.enterName')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-level">{t('users.englishLevel')}</Label>
                <Select value={editLevel} onValueChange={setEditLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('users.selectLevel')} />
                  </SelectTrigger>
                  <SelectContent>
                    {EDIT_LEVEL_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={handleSaveUser} disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {t('common.saveChanges')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('users.deleteUser')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('users.deleteConfirm')}{' '}
                <strong>{selectedUser?.name || selectedUser?.email}</strong>?{' '}
                {t('users.deleteWarning')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                {t('common.delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PermissionGuard>
  );
}
