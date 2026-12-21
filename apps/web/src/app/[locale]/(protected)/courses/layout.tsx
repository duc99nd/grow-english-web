import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'English Courses - Free Learning Paths',
    vi: 'Khóa học Tiếng Anh - Lộ trình Miễn phí',
  };

  const descriptions = {
    en: 'Explore free English courses designed for all levels. From beginner to advanced, find the perfect learning path for IELTS, TOEIC, and everyday English.',
    vi: 'Khám phá các khóa học tiếng Anh miễn phí cho mọi cấp độ. Từ cơ bản đến nâng cao, tìm lộ trình học phù hợp cho IELTS, TOEIC và tiếng Anh giao tiếp.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/courses',
    locale,
  });
}

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
