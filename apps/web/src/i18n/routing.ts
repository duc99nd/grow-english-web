import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'vi'],
  defaultLocale: 'en',
  localePrefix: 'as-needed', // Hides /en, shows /vi
});

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
