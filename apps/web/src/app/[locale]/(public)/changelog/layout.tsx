import { generatePageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  const titles = {
    en: "Changelog - What's New",
    vi: 'Changelog - Có gì mới',
  };

  const descriptions = {
    en: "Stay updated with the latest features, improvements, and bug fixes on GrowEnglish. See what we've been working on.",
    vi: 'Cập nhật các tính năng mới, cải tiến và sửa lỗi trên GrowEnglish. Xem những gì chúng tôi đang phát triển.',
  };

  return generatePageMetadata({
    title: titles[locale as 'en' | 'vi'] || titles.en,
    description: descriptions[locale as 'en' | 'vi'] || descriptions.en,
    path: '/changelog',
    locale,
  });
}

export default function ChangelogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
