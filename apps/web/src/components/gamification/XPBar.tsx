import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface XPBarProps {
  currentXP: number;
  nextLevelXP: number;
  level: number;
  className?: string;
}

export function XPBar({ currentXP, nextLevelXP, level, className }: XPBarProps) {
  const progress = Math.min(100, Math.max(0, (currentXP / nextLevelXP) * 100));

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative flex items-center justify-center p-2">
        <div className="absolute inset-0 bg-yellow-400/20 rounded-full animate-pulse-soft" />
        <Star className="text-yellow-500 fill-yellow-500 w-6 h-6 z-10" />
        <span className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 rounded-full border border-background">
          {level}
        </span>
      </div>

      <div className="flex-1 flex flex-col gap-1">
        <div className="flex justify-between text-xs font-medium text-muted-foreground px-1">
          <span>Level {level}</span>
          <span>
            {currentXP}/{nextLevelXP} XP
          </span>
        </div>

        <div className="h-4 bg-secondary rounded-full overflow-hidden border border-input relative">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 relative"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, type: 'spring', bounce: 0 }}
          >
            <div
              className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
                backgroundSize: '200% 100%',
              }}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
