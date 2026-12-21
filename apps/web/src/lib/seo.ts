import type { Metadata } from 'next';

const SITE_NAME = 'GrowEnglish';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

interface PageMetadataConfig {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  locale?: string;
}

/**
 * Generate Next.js Metadata object for a page
 */
export function generatePageMetadata({
  title,
  description,
  path = '',
  image = '/favicon.svg',
  noIndex = false,
  locale = 'en',
}: PageMetadataConfig): Metadata {
  const url = `${SITE_URL}${locale !== 'en' ? `/${locale}` : ''}${path}`;
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}${path}`,
        vi: `${SITE_URL}/vi${path}`,
      },
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: locale === 'vi' ? 'vi_VN' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

interface OrganizationSchema {
  name: string;
  url: string;
  logo: string;
  description: string;
}

interface WebPageSchema {
  title: string;
  description: string;
  url: string;
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Generate JSON-LD structured data for Organization
 */
export function generateOrganizationJsonLd(org: OrganizationSchema): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: org.name,
    url: org.url,
    logo: org.logo,
    description: org.description,

  });
}

/**
 * Generate JSON-LD structured data for WebPage
 */
export function generateWebPageJsonLd(page: WebPageSchema): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: page.url,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
  });
}

/**
 * Generate JSON-LD breadcrumb structured data
 */
export function generateBreadcrumbJsonLd(items: BreadcrumbItem[]): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  });
}

/**
 * Generate JSON-LD for Course (educational content)
 */
export function generateCourseJsonLd(course: {
  name: string;
  description: string;
  url: string;
  provider?: string;
}): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.name,
    description: course.description,
    url: course.url,
    provider: {
      '@type': 'Organization',
      name: course.provider || SITE_NAME,
      url: SITE_URL,
    },
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'USD',
    },
  });
}

/**
 * Default site-wide metadata
 */
export const defaultMetadata: Metadata = {
  title: {
    default: `${SITE_NAME} - Free English Learning Platform`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Master all 4 skills — Listening, Speaking, Reading & Writing — with personalized learning paths and real exam preparation. 100% free.',
  keywords: [
    'learn English',
    'free English course',
    'English grammar',
    'IELTS preparation',
    'TOEIC practice',
    'English vocabulary',
    'English speaking',
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: '/favicon.svg',
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@growenglish',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};
