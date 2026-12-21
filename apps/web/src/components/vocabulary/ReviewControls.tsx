'use client';

import { Button } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

interface ReviewControlsProps {
  onRate: (rating: 'hard' | 'good' | 'easy') => void;
  disabled?: boolean;
}

export function ReviewControls({ onRate, disabled }: ReviewControlsProps) {
  const t = useTranslations('review');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      if (e.key === '1' || e.key === 'ArrowLeft') onRate('hard');
      if (e.key === '2' || e.key === 'ArrowRight') onRate('good');
      if (e.key === '3') onRate('easy');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRate, disabled]);

  return (
    <div className="flex items-center justify-center gap-4 w-full max-w-md mt-8">
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1">
        <Button
          onClick={() => onRate('hard')}
          disabled={disabled}
          variant="outline"
          className="w-full h-16 rounded-2xl border-2 border-red-200 bg-red-50 hover:bg-red-100 hover:border-red-300 text-red-600 shadow-[4px_4px_0px_0px_rgba(254,202,202,1)]"
        >
          <div className="flex flex-col items-center gap-1">
            <X className="h-6 w-6" />
            <span className="text-xs font-black uppercase tracking-wider">{t('hard')} (1)</span>
          </div>
        </Button>
      </motion.div>

      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1">
        <Button
          onClick={() => onRate('good')}
          disabled={disabled}
          className="w-full h-16 rounded-2xl border-2 border-primary bg-primary text-primary-foreground shadow-[4px_4px_0px_0px_rgba(var(--primary-dark),1)]"
        >
          <div className="flex flex-col items-center gap-1">
            <Check className="h-6 w-6" />
            <span className="text-xs font-black uppercase tracking-wider">{t('good')} (2)</span>
          </div>
        </Button>
      </motion.div>
    </div>
  );
}
