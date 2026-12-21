import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'Learn English Grammar',
    vi: 'Học Ngữ pháp Tiếng Anh',
  };

  const descriptions = {
    en: 'Master English grammar from basic to advanced with interactive lessons, exercises, and instant feedback. Free grammar courses for all levels.',
    vi: 'Học ngữ pháp tiếng Anh từ cơ bản đến nâng cao với bài học tương tác, bài tập và phản hồi tức thì. Miễn phí cho mọi cấp độ.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/grammar',
    locale,
  });
}

export default function GrammarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
