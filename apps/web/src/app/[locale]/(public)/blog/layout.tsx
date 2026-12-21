import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: 'English Learning Blog - Tips & Resources',
    vi: 'Blog Học Tiếng Anh - Mẹo & Tài liệu',
  };

  const descriptions = {
    en: 'Discover English learning tips, study strategies, and resources. From grammar explanations to vocabulary building techniques for all levels.',
    vi: 'Khám phá mẹo học tiếng Anh, chiến lược học tập và tài liệu. Từ giải thích ngữ pháp đến kỹ thuật xây dựng từ vựng cho mọi cấp độ.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/blog',
    locale,
  });
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
