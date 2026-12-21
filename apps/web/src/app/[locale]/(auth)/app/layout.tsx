'use client';

import { PublicLayout } from '@/components/layout/PublicLayout';
import type React from 'react';

interface AppLayoutProps {
  children: React.ReactNode;
}

// For now, use public layout - in production this would have auth check
export default function AppLayout({ children }: AppLayoutProps) {
  return <PublicLayout>{children}</PublicLayout>;
}
