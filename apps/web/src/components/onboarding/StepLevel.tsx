import { AnimeButton } from '@/components/ui/anime-button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Signal, SignalHigh, SignalLow, SignalMedium } from 'lucide-react';

interface StepLevelProps {
  selectedLevel: string;
  onUpdate: (data: { level: string }) => void;
  onNext: () => void;
}

const LEVELS = [
  { id: 'A1', label: 'Beginner (A1)', desc: 'I know a few words and phrases.', icon: SignalLow },
  {
    id: 'A2',
    label: 'Elementary (A2)',
    desc: 'I can have simple conversations.',
    icon: SignalMedium,
  },
  {
    id: 'B1',
    label: 'Intermediate (B1)',
    desc: 'I understand most daily topics.',
    icon: SignalHigh,
  },
  { id: 'B2+', label: 'Advanced (B2+)', desc: 'I am fluent and confident.', icon: Signal },
];

export function StepLevel({ selectedLevel, onUpdate, onNext }: StepLevelProps) {
  return (
    <motion.div
      className="flex flex-col items-center text-center gap-6 w-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-primary">Your current level? 📊</h1>
        <p className="text-muted-foreground">Don't worry, you can change this later.</p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-md">
        {LEVELS.map((level) => {
          const isSelected = selectedLevel === level.id;
          const Icon = level.icon;
          return (
            <button
              type="button"
              key={level.id}
              onClick={() => {
                onUpdate({ level: level.id });
              }}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 outline-none focus:ring-2 ring-primary ring-offset-2',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-md'
                  : 'border-border bg-card hover:border-primary/50 hover:bg-accent/5'
              )}
            >
              <div
                className={cn(
                  'p-3 rounded-full bg-background border-2',
                  isSelected ? 'border-primary text-primary' : 'border-slate-200 text-slate-400'
                )}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3
                  className={cn(
                    'font-bold text-lg',
                    isSelected ? 'text-primary' : 'text-foreground'
                  )}
                >
                  {level.label}
                </h3>
                <p className="text-sm text-muted-foreground">{level.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-4 flex gap-4">
        <p className="text-sm text-muted-foreground self-center">Not sure?</p>
        <AnimeButton onClick={onNext} size="lg" disabled={!selectedLevel} className="min-w-[150px]">
          Continue →
        </AnimeButton>
      </div>
    </motion.div>
  );
}
