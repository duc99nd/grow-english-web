import { useTranslations } from 'next-intl';

export default function CareersPage() {
  const t = useTranslations('careersPage');

  return (
    <div className="container py-16 md:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
        <div className="prose dark:prose-invert">
          <p className="text-xl text-muted-foreground leading-relaxed">{t('description')}</p>
          <div className="bg-muted/50 rounded-lg p-8 text-center mt-8">
            <h3 className="text-2xl font-semibold mb-4">{t('noOpeningsTitle')}</h3>
            <p className="text-muted-foreground">{t('noOpeningsDesc')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
