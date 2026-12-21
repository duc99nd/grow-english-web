import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'English Learning Community',
    vi: 'Cộng đồng Học Tiếng Anh',
  };

  const descriptions = {
    en: 'Join our English learning community. Share tips, ask questions, and connect with fellow learners worldwide. Practice together and grow your skills.',
    vi: 'Tham gia cộng đồng học tiếng Anh. Chia sẻ mẹo, đặt câu hỏi và kết nối với học viên toàn cầu. Luyện tập cùng nhau và phát triển kỹ năng.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/community',
    locale,
  });
}

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
