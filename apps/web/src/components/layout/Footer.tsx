'use client';

import { Logo } from '@/components/shared/Logo';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Input,
  LanguageSwitcher,
  cn,
} from '@english-learning/ui';
import { ArrowRight, Facebook, Instagram } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

// Authentic Brand Icons
const FacebookBrandIcon = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'rounded-full flex items-center justify-center text-white bg-[#1877F2]',
      className
    )}
  >
    <Facebook className="w-[60%] h-[60%]" fill="currentColor" strokeWidth={0} />
  </div>
);

const InstagramBrandIcon = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'rounded-xl flex items-center justify-center text-white relative overflow-hidden',
      className
    )}
    style={{
      background:
        'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)',
    }}
  >
    <Instagram className="w-[60%] h-[60%]" strokeWidth={2} />
  </div>
);

const YoutubeBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className}>
    <title>YouTube</title>
    <path
      fill="#FF0000"
      d="M46.7 12.6c-.6-2-2.1-3.6-4.2-4.1C38.8 7.5 24 7.5 24 7.5s-14.8 0-18.5 1c-2.1.5-3.6 2-4.1 4.1C.5 16.3.5 24 .5 24s0 7.7.9 11.4c.6 2 2.1 3.6 4.1 4.1 3.7 1 18.5 1 18.5 1s14.8 0 18.5-1c2.1-.5 3.6-2 4.1-4.1.9-3.7.9-11.4.9-11.4s0-7.7-.9-11.4z"
    />
    <path fill="#fff" d="M19 31l12-7-12-7v14z" />
  </svg>
);

const TikTokBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className}>
    <title>TikTok</title>
    <circle cx="24" cy="24" r="24" fill="#000" />
    <path
      fill="#fff"
      d="M26.9 14.2c-1.3-.1-2.6-.5-3.6-1.3-.9-.6-1.4-1.5-1.7-2.6v14.5c0 1.2-.4 2.3-1.2 3.2-.8.8-1.9 1.3-3.1 1.2-1.2-.1-2.2-.6-2.9-1.5-.7-.9-.9-2.1-.6-3.2.2-1.2 1-2.2 2.1-2.8.3-.1.5-.2.8-.2v-3.7c-3.1.2-5.7 2.6-6 5.7-.3 3.1 1.8 5.9 4.8 6.6 3 .6 6-1 7.2-3.8.1-.3.2-.7.2-1v-8.1c.3.2.7.4 1 .5 1.1.5 2.3.6 3.5.5V14.2z"
      transform="translate(8, 8) scale(1.3)"
    />
  </svg>
);

const ZaloBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className}>
    <title>Zalo</title>
    <rect width="48" height="48" rx="10" fill="#0068FF" />
    <text
      x="50%"
      y="54%"
      dominantBaseline="middle"
      textAnchor="middle"
      fill="#fff"
      fontFamily="Arial, sans-serif"
      fontWeight="bold"
      fontSize="16"
      letterSpacing="-0.5"
    >
      Zalo
    </text>
  </svg>
);

const XBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <title>X</title>
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
);

export function Footer() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleLocaleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  const sections = [
    {
      id: 'product',
      title: t('footer.product'),
      links: [
        { label: t('nav.courses'), href: '/courses' },
        { label: t('nav.exams'), href: '/exams' },
        { label: t('nav.community'), href: '/community' },
        { label: t('nav.blog'), href: '/blog' },
      ],
    },
    {
      id: 'resources',
      title: t('footer.resources'),
      links: [
        { label: t('footer.help'), href: '/help' },
        { label: t('footer.blog'), href: '/blog' },
        { label: t('footer.community'), href: '/community' },
      ],
    },
    {
      id: 'company',
      title: t('footer.company'),
      links: [
        { label: t('footer.about'), href: '/about' },
        { label: t('footer.careers'), href: '/careers' },
      ],
    },
    {
      id: 'legal',
      title: t('footer.legal'),
      links: [
        { label: t('footer.terms'), href: '/terms' },
        { label: t('footer.privacy'), href: '/privacy' },
        { label: t('footer.cookies'), href: '/cookies' },
      ],
    },
  ];

  const socialLinks = [
    { icon: FacebookBrandIcon, label: 'Facebook', href: '#' },
    { icon: XBrandIcon, label: 'X', href: '#' },
    { icon: InstagramBrandIcon, label: 'Instagram', href: '#' },
    { icon: YoutubeBrandIcon, label: 'YouTube', href: '#' },
    { icon: TikTokBrandIcon, label: 'TikTok', href: '#' },
    { icon: ZaloBrandIcon, label: 'Zalo', href: '#' },
  ];

  return (
    <footer className="border-t bg-gradient-to-t from-background to-muted/20 backdrop-blur-xl">
      <div className="container py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <Logo size="lg" />
              <p className="text-muted-foreground text-base max-w-sm leading-relaxed">
                {t('footer.tagline')}
              </p>
            </div>

            {/* Newsletter */}
            <div className="space-y-3 max-w-sm">
              <h4 className="font-medium text-sm text-foreground">{t('footer.newsletterTitle')}</h4>
              <div className="flex gap-2">
                <Input
                  placeholder={t('footer.emailPlaceholder')}
                  className="bg-background/60 border-muted-foreground/20 focus-visible:ring-primary/20"
                />
                <Button
                  size="icon"
                  className="shrink-0 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Social */}
            <div className="flex gap-4 pt-2 flex-wrap">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="block hover:scale-110 transition-transform duration-200"
                  aria-label={label}
                >
                  <Icon className="h-10 w-10 sm:h-11 sm:w-11" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Section */}
          <div className="lg:col-span-7">
            {/* Desktop View (Grid) */}
            <div className="hidden md:grid grid-cols-4 gap-8">
              {sections.map((section) => (
                <div key={section.id} className="space-y-5">
                  <h4 className="font-semibold text-foreground tracking-tight">{section.title}</h4>
                  <ul className="space-y-3">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 inline-block hover:translate-x-1"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Mobile View (Accordion) */}
            <div className="md:hidden space-y-2">
              <Accordion type="single" collapsible className="w-full space-y-2">
                {sections.map((section) => (
                  <AccordionItem
                    key={section.id}
                    value={section.id}
                    className="border px-4 rounded-xl bg-card/40 data-[state=open]:bg-card/80 data-[state=open]:shadow-sm transition-all duration-200"
                  >
                    <AccordionTrigger className="text-base font-medium py-4 hover:no-underline">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-3 pb-4 pt-1">
                        {section.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 group-hover:bg-primary transition-colors" />
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            {t('footer.copyright')}
          </p>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full border border-border/50">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-xs font-medium text-muted-foreground">
                {t('footer.systemStatus')}
              </span>
            </div>
            <LanguageSwitcher currentLocale={locale} onLocaleChange={handleLocaleChange} />
          </div>
        </div>
      </div>
    </footer>
  );
}
