import { CurrencyDisplay } from '@/components/gamification/CurrencyDisplay';
import { StreakCounter } from '@/components/gamification/StreakCounter';
import { XPBar } from '@/components/gamification/XPBar';
import { SeedyMascot } from '@/components/shared/SeedyMascot';
import { AnimeButton } from '@/components/ui/anime-button';
import { Flashcard } from '@/components/vocabulary/Flashcard';
import React from 'react';

// Mock data
const MOCK_WORD = {
  id: '1',
  word: 'Serendipity',
  pronunciation: '/ˌser.ənˈdɪp.ə.ti/',
  type: 'noun',
  definition: 'The occurrence and development of events by chance in a happy or beneficial way.',
  example: 'Meeting her was a stroke of pure serendipity.',
  translation: 'Sự tình cờ may mắn',
  image: null,
  audio: null,
};

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen p-8 bg-slate-50 space-y-12">
      <header className="mb-12">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Design System Kitchen Sink 🎨</h1>
        <p className="text-slate-500 text-lg">Testing "Friendly Anime Learning" components</p>
      </header>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold border-b pb-2">1. Mascot System</h2>
        <div className="flex gap-8 items-end p-8 bg-white rounded-3xl border border-slate-200 shadow-sm">
          <div className="text-center space-y-2">
            <SeedyMascot state="happy" size="md" />
            <p className="text-xs font-mono text-slate-400">Happy</p>
          </div>
          <div className="text-center space-y-2">
            <SeedyMascot state="sad" size="md" />
            <p className="text-xs font-mono text-slate-400">Sad</p>
          </div>
          <div className="text-center space-y-2">
            <SeedyMascot state="thinking" size="md" />
            <p className="text-xs font-mono text-slate-400">Thinking</p>
          </div>
          <div className="text-center space-y-2">
            <SeedyMascot state="waving" size="md" />
            <p className="text-xs font-mono text-slate-400">Waving</p>
          </div>
          <div className="text-center space-y-2">
            <SeedyMascot state="teaching" size="md" />
            <p className="text-xs font-mono text-slate-400">Teaching</p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold border-b pb-2">2. Anime Buttons</h2>
        <div className="flex flex-wrap gap-4 p-8 bg-white rounded-3xl border border-slate-200 shadow-sm">
          <AnimeButton>Default Button</AnimeButton>
          <AnimeButton variant="secondary">Secondary</AnimeButton>
          <AnimeButton variant="outline">Outline</AnimeButton>
          <AnimeButton variant="destructive">Destructive</AnimeButton>
          <AnimeButton variant="success">Success</AnimeButton>
          <AnimeButton variant="warning">Warning</AnimeButton>
          <AnimeButton variant="info">Info</AnimeButton>
          <AnimeButton size="lg">Large Button</AnimeButton>
          <AnimeButton size="sm">Small</AnimeButton>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold border-b pb-2">3. Gamification UI</h2>
        <div className="flex flex-col gap-4 p-8 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-xl">
          <XPBar currentXP={750} nextLevelXP={1000} level={5} />
          <div className="flex gap-4">
            <StreakCounter streak={12} isActive={true} />
            <StreakCounter streak={0} isActive={false} />
            <CurrencyDisplay amount={1250} />
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold border-b pb-2">4. Flashcard</h2>
        <div className="flex flex-wrap gap-8 p-8 bg-slate-100 rounded-3xl border border-slate-200 shadow-inner">
          <FlashcardWrapper />
        </div>
      </section>
    </div>
  );
}

// Wrapper to handle flip state
function FlashcardWrapper() {
  const [isFlipped, setIsFlipped] = React.useState(false);
  return (
    <Flashcard word={MOCK_WORD} isFlipped={isFlipped} onFlip={() => setIsFlipped(!isFlipped)} />
  );
}
