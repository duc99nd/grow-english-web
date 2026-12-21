'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Star, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface XPPopupProps {
  amount: number;
  type?: 'xp' | 'seeds' | 'streak';
  show: boolean;
  onComplete?: () => void;
  position?: 'center' | 'top-right' | 'bottom-center';
}

const ICONS = {
  xp: Zap,
  seeds: Sparkles,
  streak: Star,
};

const COLORS = {
  xp: 'from-blue-500 to-purple-500',
  seeds: 'from-orange-400 to-yellow-400',
  streak: 'from-red-500 to-orange-500',
};

const LABELS = {
  xp: 'XP',
  seeds: '🌱',
  streak: '🔥',
};

export function XPPopup({
  amount,
  type = 'xp',
  show,
  onComplete,
  position = 'center',
}: XPPopupProps) {
  const shouldReduce = useReducedMotion();
  const [isVisible, setIsVisible] = useState(show);
  const Icon = ICONS[type];

  // Generate stable particle data once
  // biome-ignore lint/correctness/useExhaustiveDependencies: particles should regenerate on each popup show
  const particles = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => ({
        id: `particle-${Date.now()}-${index}`,
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200 - 50,
        delay: index * 0.1,
      })),
    [show]
  );

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  const positionClasses = {
    center: 'fixed inset-0 flex items-center justify-center z-50',
    'top-right': 'fixed top-4 right-4 z-50',
    'bottom-center': 'fixed bottom-24 left-1/2 -translate-x-1/2 z-50',
  };

  if (shouldReduce) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <div className={positionClasses[position]}>
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 20 }}
            animate={{
              scale: [0, 1.2, 1],
              opacity: 1,
              y: 0,
            }}
            exit={{ scale: 0, opacity: 0, y: -20 }}
            transition={{
              duration: 0.5,
              type: 'spring',
              stiffness: 200,
              damping: 15,
            }}
            className={`
              px-6 py-4 rounded-2xl
              bg-gradient-to-r ${COLORS[type]}
              text-white font-bold text-2xl
              shadow-2xl
              flex items-center gap-3
            `}
          >
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 1, repeat: 2 }}>
              <Icon className="w-8 h-8" />
            </motion.div>
            <span>
              +{amount} {LABELS[type]}
            </span>
          </motion.div>

          {/* Floating particles */}
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
                opacity: 1,
              }}
              animate={{
                x: particle.x,
                y: particle.y,
                scale: [0, 1, 0],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 1.5,
                delay: particle.delay,
              }}
              className="absolute w-3 h-3 rounded-full bg-yellow-400"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

// Hook for easier usage
export function useXPPopup() {
  const [popup, setPopup] = useState<{
    show: boolean;
    amount: number;
    type: 'xp' | 'seeds' | 'streak';
  }>({ show: false, amount: 0, type: 'xp' });

  const showXP = (amount: number, type: 'xp' | 'seeds' | 'streak' = 'xp') => {
    setPopup({ show: true, amount, type });
  };

  const hidePopup = () => {
    setPopup((prev) => ({ ...prev, show: false }));
  };

  const PopupComponent = () => (
    <XPPopup show={popup.show} amount={popup.amount} type={popup.type} onComplete={hidePopup} />
  );

  return { showXP, PopupComponent };
}
