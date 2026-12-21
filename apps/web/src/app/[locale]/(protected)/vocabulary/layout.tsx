import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'Master Vocabulary with Spaced Repetition',
    vi: 'Học Từ vựng với Spaced Repetition',
  };

  const descriptions = {
    en: 'Build your vocabulary effectively with AI-powered spaced repetition, interactive flashcards, and detailed progress tracking. Free for all learners.',
    vi: 'Xây dựng vốn từ vựng hiệu quả với Spaced Repetition, flashcard tương tác và theo dõi tiến độ chi tiết. Miễn phí cho tất cả học viên.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/vocabulary',
    locale,
  });
}

export default function VocabularyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
