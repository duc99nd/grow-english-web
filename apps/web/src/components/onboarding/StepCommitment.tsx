import { AnimeButton } from '@/components/ui/anime-button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface StepCommitmentProps {
  minutes: number;
  onUpdate: (data: { minutesPerDay: number }) => void;
  onNext: () => void;
  isSubmitting?: boolean;
}

const OPTIONS = [
  { min: 5, label: 'Casual', emoji: '☕' },
  { min: 10, label: 'Regular', emoji: '🌱' },
  { min: 15, label: 'Serious', emoji: '🔥' },
  { min: 30, label: 'Intense', emoji: '🚀' },
];

export function StepCommitment({
  minutes,
  onUpdate,
  onNext,
  isSubmitting = false,
}: StepCommitmentProps) {
  return (
    <motion.div
      className="flex flex-col items-center text-center gap-8 w-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-primary">Daily Commitment ⏰</h1>
        <p className="text-muted-foreground">
          Consistency is key! Picking a small goal helps you build a streak.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
        {OPTIONS.map((opt) => {
          const isSelected = minutes === opt.min;
          return (
            <button
              type="button"
              key={opt.min}
              onClick={() => onUpdate({ minutesPerDay: opt.min })}
              className={cn(
                'flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 transition-all duration-200 outline-none',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-[0_4px_0_0_rgba(var(--primary),0.2)] -translate-y-1'
                  : 'border-border bg-card hover:border-primary/30'
              )}
            >
              <span className="text-4xl mb-1">{opt.emoji}</span>
              <span className="font-bold text-lg">{opt.min} min</span>
              <span className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm flex items-start gap-3 w-full max-w-md text-left">
        <Clock className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          <strong>Tip:</strong> Users who start with <strong>10 minutes/day</strong> are 3x more
          likely to maintain a 30-day streak!
        </p>
      </div>

      <div className="pt-4">
        <AnimeButton
          onClick={onNext}
          size="lg"
          variant={minutes >= 10 ? 'default' : 'secondary'}
          className="w-full max-w-xs text-lg py-6"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Setting up...' : 'Start My Journey 🚀'}
        </AnimeButton>
      </div>
    </motion.div>
  );
}
