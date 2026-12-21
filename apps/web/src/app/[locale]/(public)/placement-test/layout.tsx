import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'English Placement Test - Free Level Assessment',
    vi: 'Kiểm tra Trình độ Tiếng Anh - Miễn phí',
  };

  const descriptions = {
    en: 'Take our free 5-minute placement test to assess your English level (A1-C2). Get personalized course recommendations based on your results.',
    vi: 'Làm bài kiểm tra xếp lớp 5 phút miễn phí để đánh giá trình độ tiếng Anh (A1-C2). Nhận gợi ý khóa học phù hợp dựa trên kết quả.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/placement-test',
    locale,
  });
}

export default function PlacementTestLayout({ children }: { children: React.ReactNode }) {
  return children;
}
