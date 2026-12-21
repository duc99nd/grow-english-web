import { useTranslations } from 'next-intl';

export default function AboutPage() {
  const t = useTranslations('aboutPage');

  return (
    <div className="container py-16 md:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
        <div className="prose dark:prose-invert">
          <p className="text-xl text-muted-foreground leading-relaxed">{t('p1')}</p>
          <p>{t('p2')}</p>
          <p>{t('p3')}</p>
        </div>
      </div>
    </div>
  );
}
