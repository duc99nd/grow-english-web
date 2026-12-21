import { AnimeButton } from '@/components/ui/anime-button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface StepGoalProps {
  selectedGoals: string[];
  onUpdate: (data: { goals: string[] }) => void;
  onNext: () => void;
}

const GOALS = [
  { id: 'daily_conv', label: '🗣️ Daily Conversation', desc: 'Chat with friends & travel' },
  { id: 'career', label: '💼 Career Growth', desc: 'Business English & Emailing' },
  { id: 'exams', label: '🎓 Exams (IELTS/TOEIC)', desc: 'Prepare for certifications' },
  { id: 'entertainment', label: '🎬 Movies & Culture', desc: 'Understand content properly' },
  { id: 'studies', label: '📚 Academic Studies', desc: 'Read papers & write essays' },
];

export function StepGoal({ selectedGoals, onUpdate, onNext }: StepGoalProps) {
  const toggleGoal = (id: string) => {
    if (selectedGoals.includes(id)) {
      onUpdate({ goals: selectedGoals.filter((g) => g !== id) });
    } else {
      onUpdate({ goals: [...selectedGoals, id] });
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center text-center gap-6 w-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-primary">What's your main goal? 🎯</h1>
        <p className="text-muted-foreground">Select all that apply. We'll personalize your path.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-xl">
        {GOALS.map((goal) => {
          const isSelected = selectedGoals.includes(goal.id);
          return (
            <button
              type="button"
              key={goal.id}
              onClick={() => toggleGoal(goal.id)}
              className={cn(
                'relative p-4 rounded-xl border-2 text-left transition-all duration-200 outline-none focus:ring-2 ring-primary ring-offset-2',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-[0_4px_0_0_rgba(var(--primary),0.2)] translate-y-[-2px]'
                  : 'border-border bg-card hover:border-primary/50 hover:bg-accent/5'
              )}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3
                    className={cn(
                      'font-bold text-lg',
                      isSelected ? 'text-primary' : 'text-foreground'
                    )}
                  >
                    {goal.label}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{goal.desc}</p>
                </div>
                {isSelected && (
                  <div className="bg-primary text-primary-foreground rounded-full p-1">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-4">
        <AnimeButton
          onClick={onNext}
          size="lg"
          className="min-w-[200px]"
          disabled={selectedGoals.length === 0}
        >
          Continue →
        </AnimeButton>
      </div>
    </motion.div>
  );
}
