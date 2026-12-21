'use client';
import { PermissionGuard } from '@/components/admin/permission-guard';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useToast,
} from '@english-learning/ui';
import { useForm } from '@tanstack/react-form';
import { Edit, Plus, Shield, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { z } from 'zod';

// Types
interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  _count: { admins: number };
}

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: { id: string; name: string } | null;
  permissions: string[] | null;
}

export default function RolesPage() {
  const t = useTranslations('admin');
  const [roles, setRoles] = useState<Role[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<string[]>([]);
  const [_loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Validation schemas with translations
  const roleSchema = z.object({
    name: z.string().min(2, t('roles.validation.nameMinLength')),
    description: z.string(),
    permissions: z.array(z.string()).min(1, t('roles.validation.permissionsRequired')),
  });

  const adminSchema = z.object({
    email: z.string().email(t('roles.validation.emailInvalid')),
    name: z.string().min(2, t('roles.validation.nameMinLength')),
    password: z.string().refine((val) => val === '' || val.length >= 6, {
      message: t('roles.validation.passwordMinLength'),
    }),
    roleId: z.string(),
  });

  // State for Dialogs
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rolesRes, adminsRes, permsRes] = await Promise.all([
        fetch('/api/proxy/admin/roles'),
        fetch('/api/proxy/admin/admins'),
        fetch('/api/proxy/admin/roles/permissions'),
      ]);

      if (rolesRes.ok) setRoles(await rolesRes.json());
      if (adminsRes.ok) setAdmins(await adminsRes.json());
      if (permsRes.ok) setAvailablePermissions(await permsRes.json());
    } catch (error) {
      console.error(error);
      toast({ title: t('roles.errorLoading'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // Handlers
  const isAdminEdit = !!editingAdmin;
  const isRoleEdit = !!editingRole;

  // TanStack Form for Role
  const roleForm = useForm({
    defaultValues: {
      name: editingRole?.name || '',
      description: editingRole?.description || '',
      permissions: editingRole?.permissions || ([] as string[]),
    },
    validators: {
      onChange: roleSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const url = isRoleEdit
          ? `/api/proxy/admin/roles/${editingRole?.id}`
          : '/api/proxy/admin/roles';
        const method = isRoleEdit ? 'PUT' : 'POST';

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(value),
        });

        if (!res.ok) throw new Error('Failed to save role');

        toast({ title: t('roles.roleSaved') });
        setRoleDialogOpen(false);
        fetchData();
      } catch (_error) {
        toast({ title: t('roles.errorSaving'), variant: 'destructive' });
      }
    },
  });

  // TanStack Form for Admin
  const adminForm = useForm({
    defaultValues: {
      email: editingAdmin?.email || '',
      name: editingAdmin?.name || '',
      password: '',
      roleId: editingAdmin?.role?.id || '',
    },
    validators: {
      onChange: adminSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const url = isAdminEdit
          ? `/api/proxy/admin/admins/${editingAdmin?.id}`
          : '/api/proxy/admin/admins';
        const method = isAdminEdit ? 'PUT' : 'POST';

        // Clean up empty password if editing
        const payload: Record<string, unknown> = { ...value };
        if (isAdminEdit && !payload.password) {
          payload.password = undefined;
        }

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error('Failed to save admin');

        toast({ title: t('roles.adminSaved') });
        setAdminDialogOpen(false);
        fetchData();
      } catch (_error) {
        toast({ title: t('roles.errorSaving'), variant: 'destructive' });
      }
    },
  });

  const handleDeleteRole = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    try {
      const res = await fetch(`/api/proxy/admin/roles/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete');
      }
      toast({ title: t('roles.roleDeleted') });
      fetchData();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('roles.errorDeleting');
      toast({ title: message, variant: 'destructive' });
    }
  };

  const openRoleDialog = (role: Role | null) => {
    setEditingRole(role);
    roleForm.reset();
    if (role) {
      roleForm.setFieldValue('name', role.name);
      roleForm.setFieldValue('description', role.description || '');
      roleForm.setFieldValue('permissions', role.permissions);
    } else {
      roleForm.setFieldValue('name', '');
      roleForm.setFieldValue('description', '');
      roleForm.setFieldValue('permissions', []);
    }
    setRoleDialogOpen(true);
  };

  const openAdminDialog = (admin: AdminUser | null) => {
    setEditingAdmin(admin);
    adminForm.reset();
    if (admin) {
      adminForm.setFieldValue('email', admin.email);
      adminForm.setFieldValue('name', admin.name);
      adminForm.setFieldValue('roleId', admin.role?.id || '');
      adminForm.setFieldValue('password', '');
    } else {
      adminForm.setFieldValue('email', '');
      adminForm.setFieldValue('name', '');
      adminForm.setFieldValue('roleId', '');
      adminForm.setFieldValue('password', '');
    }
    setAdminDialogOpen(true);
  };

  return (
    <PermissionGuard
      required="system:settings"
      fallback={<div className="p-4 text-center">{t('common.accessDenied')}</div>}
    >
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">{t('roles.title')}</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Roles Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t('roles.rolesSection')}</CardTitle>
              <Button size="sm" onClick={() => openRoleDialog(null)}>
                <Plus className="h-4 w-4 mr-2" /> {t('roles.newRole')}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('roles.roleName')}</TableHead>
                    <TableHead>{t('roles.staffCount')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          {role.name}
                        </div>
                        <div className="text-xs text-muted-foreground">{role.description}</div>
                      </TableCell>
                      <TableCell>{role._count.admins}</TableCell>
                      <TableCell className="text-right">
                        {role.name !== 'Super Admin' && (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => openRoleDialog(role)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDeleteRole(role.id)}
                              disabled={role._count.admins > 0}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Staff Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t('roles.staffSection')}</CardTitle>
              <Button size="sm" onClick={() => openAdminDialog(null)}>
                <Plus className="h-4 w-4 mr-2" /> {t('roles.newAdmin')}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('roles.name')}</TableHead>
                    <TableHead>{t('roles.role')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell>
                        <div className="font-medium">{admin.name}</div>
                        <div className="text-xs text-muted-foreground">{admin.email}</div>
                      </TableCell>
                      <TableCell>
                        {admin.role ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                            {admin.role.name}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">{t('roles.noRole')}</span>
                        )}
                        {admin.permissions && admin.permissions.length > 0 && (
                          <span className="ml-1 text-xs text-warning">
                            {t('roles.customPerms')}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" onClick={() => openAdminDialog(admin)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Role Dialog */}
        <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isRoleEdit ? t('roles.editRole') : t('roles.createRole')}</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                roleForm.handleSubmit();
              }}
              className="space-y-4"
            >
              <roleForm.Field name="name">
                {(field) => (
                  <FormItem>
                    <FormLabel>{t('roles.roleName')}</FormLabel>
                    <FormControl>
                      <Input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </FormControl>
                    {field.state.meta.errors.length > 0 && (
                      <FormMessage>{String(field.state.meta.errors[0])}</FormMessage>
                    )}
                  </FormItem>
                )}
              </roleForm.Field>

              <roleForm.Field name="description">
                {(field) => (
                  <FormItem>
                    <FormLabel>{t('roles.description')}</FormLabel>
                    <FormControl>
                      <Input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </FormControl>
                  </FormItem>
                )}
              </roleForm.Field>

              <roleForm.Field name="permissions">
                {(field) => (
                  <div className="space-y-2">
                    <Label>{t('roles.permissions')}</Label>
                    <div className="grid grid-cols-2 gap-2 border p-4 rounded-md h-60 overflow-y-auto">
                      {availablePermissions.map((perm) => (
                        <label
                          key={perm}
                          className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300"
                            checked={field.state.value?.includes(perm) || false}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              const current = field.state.value || [];
                              field.handleChange(
                                checked
                                  ? [...current, perm]
                                  : current.filter((p: string) => p !== perm)
                              );
                            }}
                          />
                          {perm}
                        </label>
                      ))}
                    </div>
                    {field.state.meta.errors.length > 0 && (
                      <FormMessage>{String(field.state.meta.errors[0])}</FormMessage>
                    )}
                  </div>
                )}
              </roleForm.Field>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setRoleDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button type="submit">{t('common.save')}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Admin Dialog */}
        <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {isAdminEdit ? t('roles.editAdmin') : t('roles.createAdmin')}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                adminForm.handleSubmit();
              }}
              className="space-y-4"
            >
              <adminForm.Field name="email">
                {(field) => (
                  <FormItem>
                    <FormLabel>{t('roles.email')}</FormLabel>
                    <FormControl>
                      <Input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        disabled={isAdminEdit}
                      />
                    </FormControl>
                    {field.state.meta.errors.length > 0 && (
                      <FormMessage>{String(field.state.meta.errors[0])}</FormMessage>
                    )}
                  </FormItem>
                )}
              </adminForm.Field>

              <adminForm.Field name="name">
                {(field) => (
                  <FormItem>
                    <FormLabel>{t('roles.name')}</FormLabel>
                    <FormControl>
                      <Input
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </FormControl>
                    {field.state.meta.errors.length > 0 && (
                      <FormMessage>{String(field.state.meta.errors[0])}</FormMessage>
                    )}
                  </FormItem>
                )}
              </adminForm.Field>

              <adminForm.Field name="password">
                {(field) => (
                  <FormItem>
                    <FormLabel>
                      {t('roles.password')} {isAdminEdit && t('roles.passwordHint')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </FormControl>
                  </FormItem>
                )}
              </adminForm.Field>

              <adminForm.Field name="roleId">
                {(field) => (
                  <FormItem>
                    <FormLabel>{t('roles.role')}</FormLabel>
                    <Select
                      onValueChange={(val) => field.handleChange(val)}
                      defaultValue={field.state.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('roles.selectRole')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              </adminForm.Field>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setAdminDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button type="submit">{t('common.save')}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGuard>
  );
}
