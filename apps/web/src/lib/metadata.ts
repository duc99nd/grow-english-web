import type { Metadata } from 'next';

export const siteMetadata: Metadata = {
  title: {
    default: 'English Learning Platform',
    template: '%s | English Learning',
  },
  description:
    'Learn English effectively with interactive lessons, vocabulary, grammar, and practice tests',
  keywords: ['English learning', 'IELTS', 'TOEIC', 'vocabulary', 'grammar', 'practice tests'],
  authors: [{ name: 'English Learning Team' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'http://localhost:3000',
    siteName: 'English Learning Platform',
    title: 'English Learning Platform',
    description: 'Learn English effectively with interactive lessons and practice',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'English Learning Platform',
    description: 'Learn English effectively with interactive lessons',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const vocabularyMetadata: Metadata = {
  title: 'Vocabulary',
  description:
    'Learn and practice English vocabulary with interactive flashcards and spaced repetition',
  openGraph: {
    title: 'Vocabulary | English Learning',
    description: 'Master English vocabulary with our interactive learning system',
  },
};

export const gamesMetadata: Metadata = {
  title: 'Vocabulary Games',
  description: 'Fun and interactive vocabulary games to enhance your learning',
};

export const dashboardMetadata: Metadata = {
  title: 'Dashboard',
  description: 'Track your learning progress, streaks, and achievements',
};
