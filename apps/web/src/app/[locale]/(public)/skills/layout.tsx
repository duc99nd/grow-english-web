import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'Master 4 English Skills',
    vi: 'Thành thạo 4 Kỹ năng Tiếng Anh',
  };

  const descriptions = {
    en: 'Develop all 4 English skills: Listening, Speaking, Reading, and Writing. Interactive lessons with AI-powered feedback for effective learning.',
    vi: 'Phát triển 4 kỹ năng tiếng Anh: Nghe, Nói, Đọc, Viết. Bài học tương tác với phản hồi AI để học tập hiệu quả.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/skills',
    locale,
  });
}

export default function SkillsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
