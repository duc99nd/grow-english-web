import {} from '@/components/ui/tooltip'; // Assuming shadcn tooltip exists
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface StreakCounterProps {
  streak: number;
  isActive: boolean; // True if practiced today
  className?: string;
}

export function StreakCounter({ streak, isActive, className }: StreakCounterProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 bg-background border rounded-full shadow-sm hover:shadow-md transition-shadow cursor-default',
        className
      )}
    >
      <div className="relative">
        <motion.div
          animate={isActive ? { scale: [1, 1.2, 1] } : {}}
          transition={{ repeat: isActive ? Number.POSITIVE_INFINITY : 0, duration: 2 }}
        >
          <Flame
            className={cn(
              'w-5 h-5 transition-colors',
              isActive
                ? 'text-orange-500 fill-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]'
                : 'text-slate-400'
            )}
          />
        </motion.div>
        {isActive && (
          <motion.div
            className="absolute -top-1 -right-0.5 w-2 h-2 bg-red-500 rounded-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.5 }}
          />
        )}
      </div>

      <span
        className={cn('font-bold text-sm', isActive ? 'text-orange-600' : 'text-muted-foreground')}
      >
        {streak}
      </span>
    </div>
  );
}
