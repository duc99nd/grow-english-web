import { useTranslations } from 'next-intl';

export default function PrivacyPage() {
  const t = useTranslations('privacyPage');

  return (
    <div className="container py-16 md:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-xl text-muted-foreground leading-relaxed mb-8">{t('intro')}</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.collection.title')}</h2>
              <p className="text-muted-foreground">{t('sections.collection.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.usage.title')}</h2>
              <p className="text-muted-foreground">{t('sections.usage.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.protection.title')}</h2>
              <p className="text-muted-foreground">{t('sections.protection.content')}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
