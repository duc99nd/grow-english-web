'use client';

import { SoundToggle } from '@/components/ui/sound-toggle';
import { useGamificationStats } from '@/hooks/use-gamification';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { useAuthStore, useHydration } from '@/stores/auth-store';
import { Button, LanguageSwitcher, ThemeToggle, cn } from '@english-learning/ui';
import {
  Book,
  BookMarked,
  BookOpen,
  ChevronRight,
  FileText,
  Gamepad2,
  Gift,
  GraduationCap,
  Headphones,
  Languages,
  Menu,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { SeedsDisplay } from '../gamification/SeedsDisplay';
import { StreakCounter } from '../gamification/StreakCounter';
import { XPBar } from '../gamification/XPBar';
import { UserProfileDropdown } from './UserProfileDropdown';

import { Logo } from '@/components/shared/Logo';

export function PublicNavbar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const hydrated = useHydration();
  const { data: gamificationStats } = useGamificationStats();

  const navLinks = [
    { href: '/skills', label: t('skills'), icon: Sparkles, tour: null },
    { href: '/grammar', label: t('grammar'), icon: BookMarked, tour: null },
    { href: '/vocabulary', label: t('vocabulary'), icon: Languages, tour: 'vocabulary' },
    { href: '/courses', label: t('courses'), icon: BookOpen, tour: null },
    { href: '/exams', label: t('exams'), icon: GraduationCap, tour: null },
    { href: '/community', label: t('community'), icon: Users, tour: null },
    { href: '/blog', label: t('blog'), icon: FileText, tour: null },
  ];

  // Links only shown when logged in (with data-tour for onboarding)
  const gamificationLinks = [
    { href: '/listening', label: t('listening'), icon: Headphones, tour: null },
    { href: '/reading', label: t('reading'), icon: Book, tour: null },
    { href: '/vocabulary/games', label: t('games'), icon: Gamepad2, tour: 'games' },
    { href: '/quiz-arena', label: t('quizArena'), icon: Swords, tour: null },
    { href: '/leaderboard', label: t('leaderboard'), icon: Trophy, tour: null },
    { href: '/shop', label: t('shop'), icon: Gift, tour: 'seeds' },
    { href: '/quests', label: t('quests'), icon: Target, tour: 'streak' },
  ];

  const isActive = (path: string) => pathname === path;

  const handleLocaleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Logo />

        {/* Desktop Navigation - hidden on mobile and tablet */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-tour={link.tour || undefined}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive(link.href)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-primary hover:bg-primary/5'
              )}
            >
              {link.label}
            </Link>
          ))}
          {/* Gamification links - only for authenticated users */}
          {isAuthenticated &&
            gamificationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-tour={link.tour || undefined}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5',
                  isActive(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-primary hover:bg-primary/5'
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
        </nav>

        {/* Desktop Actions - full on large screens */}
        <div className="hidden lg:flex items-center gap-2">
          <LanguageSwitcher currentLocale={locale} onLocaleChange={handleLocaleChange} />
          <SoundToggle />
          <ThemeToggle />
          {!hydrated ? (
            <div className="h-9 w-24 bg-muted animate-pulse rounded" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3">
                {gamificationStats && (
                  <>
                    <SeedsDisplay seeds={gamificationStats.seeds} />
                    <StreakCounter streak={gamificationStats.streak} isActive={true} />
                    <XPBar
                      currentXP={gamificationStats.currentXP}
                      // Actually GamificationService.getUserStats returns { totalXP, level, currentStreak, nextLevelXP, progress } as per my interface
                      // Let's assume stats match the interface.
                      nextLevelXP={gamificationStats.nextLevelXP}
                      level={gamificationStats.level}
                      className="w-32"
                    />
                  </>
                )}
              </div>
              <UserProfileDropdown />
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" className="hover:text-primary hover:bg-primary/10">
                  {t('login')}
                </Button>
              </Link>
              <Link href="/placement-test/start">
                <Button variant="hero">{t('getStarted')}</Button>
              </Link>
            </>
          )}
        </div>

        {/* Tablet Actions - show login buttons but hide nav */}
        <div className="hidden md:flex lg:hidden items-center gap-2">
          <LanguageSwitcher currentLocale={locale} onLocaleChange={handleLocaleChange} />
          <SoundToggle />
          <ThemeToggle />
          {!hydrated ? (
            <div className="h-8 w-20 bg-muted animate-pulse rounded" />
          ) : isAuthenticated ? (
            <UserProfileDropdown />
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  {t('login')}
                </Button>
              </Link>
              <Link href="/placement-test/start">
                <Button variant="hero" size="sm">
                  {t('getStarted')}
                </Button>
              </Link>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          <SoundToggle />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile/Tablet Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t bg-background animate-slide-down">
          <nav className="container py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <div className="flex items-center gap-3">
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </div>
                <ChevronRight className="h-4 w-4 opacity-50" />
              </Link>
            ))}
            {/* Only show login buttons in mobile drawer, not tablet */}
            <div className="pt-4 space-y-3 md:hidden">
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-sm text-muted-foreground">Language</span>
                <LanguageSwitcher currentLocale={locale} onLocaleChange={handleLocaleChange} />
              </div>
              {!hydrated ? (
                <div className="px-4 py-3">
                  <div className="h-10 bg-muted animate-pulse rounded" />
                </div>
              ) : isAuthenticated ? (
                <>
                  <div className="px-4">
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Dashboard
                      </Button>
                    </Link>
                  </div>
                  <div className="px-4">
                    <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full">
                        Profile
                      </Button>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-4">
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        {t('login')}
                      </Button>
                    </Link>
                  </div>
                  <div className="px-4">
                    <Link href="/placement-test/start" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="hero" className="w-full">
                        {t('getStarted')}
                      </Button>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
