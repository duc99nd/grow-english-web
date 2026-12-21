'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useMemo } from 'react';

type UserRole = {
  id: string;
  name: string;
  permissions: string[];
};

type User = {
  role: UserRole | string | null;
  permissions?: string[];
};

function collectRolePermissions(user: User): Set<string> | null {
  if (!user.role || typeof user.role === 'string') {
    return null;
  }

  // Super Admin bypass
  if (user.role.name === 'Super Admin') {
    return null; // Signal to bypass
  }

  const permissions = new Set<string>();
  for (const p of user.role.permissions) {
    permissions.add(p);
  }
  return permissions;
}

function collectUserPermissions(user: User): Set<string> {
  const permissions = new Set<string>();

  if (!user.permissions || !Array.isArray(user.permissions)) {
    return permissions;
  }

  for (const p of user.permissions) {
    permissions.add(p);
  }

  return permissions;
}

export function usePermission() {
  const user = useAuthStore((state) => state.user);

  const hasPermission = useMemo(() => {
    return (requiredPermission: string) => {
      if (!user) return false;

      // Check if user is Admin (role is object)
      if (typeof user.role === 'string') {
        if (user.role === 'USER') return false;
      }

      const rolePermissions = collectRolePermissions(user);
      // Super Admin bypass
      if (rolePermissions === null && user.role && typeof user.role !== 'string') {
        return true;
      }

      const userPermissions = collectUserPermissions(user);

      // Merge permissions
      if (rolePermissions) {
        for (const p of rolePermissions) {
          userPermissions.add(p);
        }
      }

      return userPermissions.has(requiredPermission);
    };
  }, [user]);

  const hasAnyPermission = (permissions: string[]) => {
    return permissions.some((p) => hasPermission(p));
  };

  const hasAllPermissions = (permissions: string[]) => {
    return permissions.every((p) => hasPermission(p));
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    user,
    isAdmin: user?.role && typeof user.role !== 'string',
  };
}
