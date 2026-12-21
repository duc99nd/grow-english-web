import { FlashcardDeck } from '@/components/vocabulary/FlashcardDeck';
import { useTranslations } from 'next-intl';

export default function ReviewPage() {
  const t = useTranslations('review');

  return (
    <div className="container py-8 relative min-h-screen">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-slate-800 mb-2">{t('title')}</h1>
          <p className="text-slate-500">{t('subtitle')}</p>
        </div>

        <FlashcardDeck />
      </div>

      {/* Background decorations */}
      <div className="fixed top-20 left-10 w-32 h-32 bg-yellow-100 rounded-full blur-3xl -z-10 opacity-50" />
      <div className="fixed bottom-20 right-10 w-40 h-40 bg-blue-100 rounded-full blur-3xl -z-10 opacity-50" />
    </div>
  );
}
