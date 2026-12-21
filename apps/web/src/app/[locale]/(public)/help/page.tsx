import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function HelpPage() {
  const t = useTranslations('helpPage');

  return (
    <div className="container py-16 md:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-xl text-muted-foreground">{t('subtitle')}</p>

          <div className="max-w-md mx-auto relative mt-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                className="w-full h-12 pl-10 pr-4 rounded-lg border bg-background ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 mt-12">
          {['gettingStarted', 'account', 'features', 'support'].map((category) => (
            <div
              key={category}
              className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              <h3 className="font-semibold text-lg mb-2">{t(`categories.${category}`)}</h3>
              <p className="text-muted-foreground text-sm">
                {t('findAnswers', { category: t(`categories.${category}`).toLowerCase() })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
