'use client';

import { cn } from '@english-learning/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';

// Omit conflicting events that Framer Motion overrides
type DivProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onAnimationStart' | 'onAnimationEnd' | 'onDrag' | 'onDragStart' | 'onDragEnd'
>;

interface AnimatedCardProps extends DivProps {
  children: ReactNode;
  hover?: 'lift' | 'glow' | 'scale' | 'none';
  delay?: number;
}

export const AnimatedCard = forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ children, hover = 'lift', delay = 0, className, ...props }, ref) => {
    const shouldReduce = useReducedMotion();

    const hoverVariants = {
      lift: { y: -4, boxShadow: '0 12px 24px -8px rgba(0, 0, 0, 0.15)' },
      glow: { boxShadow: '0 0 20px 4px rgba(var(--primary), 0.3)' },
      scale: { scale: 1.02 },
      none: {},
    };

    if (shouldReduce) {
      return (
        <div
          ref={ref}
          className={cn('rounded-xl border bg-card text-card-foreground shadow-sm', className)}
          {...props}
        >
          {children}
        </div>
      );
    }

    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-xl border bg-card text-card-foreground shadow-sm cursor-pointer',
          className
        )}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.4,
          delay,
          type: 'spring',
          stiffness: 100,
          damping: 15,
        }}
        whileHover={hover !== 'none' ? hoverVariants[hover] : undefined}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

AnimatedCard.displayName = 'AnimatedCard';
