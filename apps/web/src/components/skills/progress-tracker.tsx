'use client';

import type { SkillType } from '@/types/skills';
import { Progress } from '@english-learning/ui';
import { motion } from 'framer-motion';

// ... existing imports ...

interface ProgressTrackerProps {
  current: number;
  total: number;
  skillType: SkillType;
  className?: string;
}

const skillColors = {
  listening: 'from-blue-500 to-cyan-500',
  speaking: 'from-rose-500 to-pink-500',
  reading: 'from-emerald-500 to-green-500',
  writing: 'from-amber-500 to-orange-500',
};

export function ProgressTracker({ current, total, skillType, className }: ProgressTrackerProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">
          {current} / {total} lessons completed
        </span>
        <span className="text-sm font-bold">{percentage}%</span>
      </div>
      <div className="relative">
        <Progress value={percentage} className="h-3 overflow-hidden" />
        <motion.div
          className={`absolute inset-0 bg-gradient-to-r ${skillColors[skillType]} opacity-20 rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
