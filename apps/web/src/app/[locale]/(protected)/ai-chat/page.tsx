import { ChatWidget } from '@/components/ai/ChatWidget';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'aiChat' });
  return {
    title: t('title') || 'AI English Tutor',
    description: t('description') || 'Chat with our AI tutor to improve your English skills',
  };
}

export default function AIChatPage() {
  const t = useTranslations('aiChat');
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-6">
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-3xl font-bold tracking-tighter text-slate-900 sm:text-4xl">
            {t('title')}
          </h1>
          <p className="text-slate-500 max-w-lg mx-auto">{t('subtitle')}</p>
        </div>

        <ChatWidget className="h-[700px] shadow-xl border-slate-200/60" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-sm text-slate-500 mt-8">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="block text-2xl mb-2">💬</span>
            <p>{t('features.conversation')}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="block text-2xl mb-2">📝</span>
            <p>{t('features.grammar')}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span className="block text-2xl mb-2">📚</span>
            <p>{t('features.vocabulary')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
