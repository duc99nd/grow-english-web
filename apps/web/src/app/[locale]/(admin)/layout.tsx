'use client';

import { Link, usePathname, useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import { Button, LanguageSwitcher, cn } from '@english-learning/ui';

import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import type React from 'react';
import { useState } from 'react';

const sidebarItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: Home }, // Public for all admins
  { name: 'Users', href: '/admin/users', icon: Users, permission: 'users:read' },
  { name: 'Courses', href: '/admin/courses', icon: BookOpen, permission: 'courses:read' },
  { name: 'Blog', href: '/admin/blog', icon: FileText, permission: 'blog:read' },
  { name: 'Grammar', href: '/admin/grammar', icon: GraduationCap, permission: 'courses:read' }, // Assuming part of course content
  {
    name: 'Placement Test',
    href: '/admin/placement-test',
    icon: ClipboardList,
    permission: 'users:read',
  },
  { name: 'Skills', href: '/admin/skills', icon: Layers, permission: 'courses:read' },
  { name: 'Flashcards', href: '/admin/flashcards', icon: Layers, permission: 'courses:read' },
  {
    name: 'Vocabulary AI',
    href: '/admin/vocabulary/generator',
    icon: Sparkles,
    permission: 'courses:write',
  },
  { name: 'Progress', href: '/admin/progress', icon: TrendingUp, permission: 'users:read' },
  {
    name: 'Community',
    href: '/admin/community',
    icon: MessageSquare,
    permission: 'community:read',
  },
  {
    name: 'Notifications',
    href: '/admin/notifications/broadcasts',
    icon: Bell,
    permission: 'system:settings',
  },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart3, permission: 'system:settings' },
  { name: 'Roles & Staff', href: '/admin/roles', icon: Shield, permission: 'system:settings' },
  { name: 'Settings', href: '/admin/settings', icon: Settings, permission: 'system:settings' },
];

// ...

import { PermissionGuard } from '@/components/admin/permission-guard';

// ...

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const locale = useLocale();
  const { user } = useAuthStore();

  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Don't show layout for login page
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setSidebarOpen(false)}
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-card border-r transition-transform duration-300',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-600 flex items-center justify-center shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold">
                Grow<span className="text-primary">English</span>
              </span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              const link = (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );

              if (item.permission) {
                return (
                  <PermissionGuard key={item.name} required={item.permission}>
                    {link}
                  </PermissionGuard>
                );
              }

              return link;
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Link href="/">
              <Button variant="outline" className="w-full gap-2">
                <LogOut className="h-4 w-4" />
                Exit Admin
              </Button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 border-b bg-background/95 backdrop-blur">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <div className="text-sm text-right hidden md:block">
              <p className="font-medium">Admin</p>
              <p className="text-xs text-muted-foreground">admin@example.com</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-primary-foreground text-sm font-medium overflow-hidden">
              {user?.name?.[0] || 'A'}
            </div>
            <LanguageSwitcher
              currentLocale={locale}
              onLocaleChange={(newLocale) => router.replace(pathname, { locale: newLocale })}
            />
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
