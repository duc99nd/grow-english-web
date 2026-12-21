import { useTranslations } from 'next-intl';

export default function TermsPage() {
  const t = useTranslations('termsPage');

  return (
    <div className="container py-16 md:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-xl text-muted-foreground leading-relaxed mb-8">{t('intro')}</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.acceptance.title')}</h2>
              <p className="text-muted-foreground">{t('sections.acceptance.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.usage.title')}</h2>
              <p className="text-muted-foreground">{t('sections.usage.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.accounts.title')}</h2>
              <p className="text-muted-foreground">{t('sections.accounts.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">{t('sections.content.title')}</h2>
              <p className="text-muted-foreground">{t('sections.content.content')}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
