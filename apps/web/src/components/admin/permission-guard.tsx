'use client';

import { usePermission } from '@/hooks/use-permission';
import type { ReactNode } from 'react';

interface PermissionGuardProps {
  required: string | string[]; // Single permission or array
  children: ReactNode;
  fallback?: ReactNode; // What to show if permission denied (default: null)
  requireAll?: boolean; // If array provided, require ALL? (default: true. If false, require ANY)
}

export function PermissionGuard({
  required,
  children,
  fallback = null,
  requireAll = true,
}: PermissionGuardProps) {
  const { hasAllPermissions, hasAnyPermission } = usePermission();

  const permissions = Array.isArray(required) ? required : [required];

  const isAllowed = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions);

  if (!isAllowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
