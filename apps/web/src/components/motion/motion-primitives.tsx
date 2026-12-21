'use client';

import { variants } from '@/lib/motion-config';
import { type HTMLMotionProps, motion, useReducedMotion } from 'framer-motion';
import { type ReactNode, forwardRef } from 'react';

interface BaseMotionProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  as?: React.ElementType;
}

export const FadeIn = forwardRef<HTMLDivElement, BaseMotionProps>(
  ({ children, delay = 0, duration = 0.3, className, ...props }, ref) => {
    const shouldReduce = useReducedMotion();

    if (shouldReduce) {
      return <div className={className}>{children}</div>;
    }

    return (
      <motion.div
        ref={ref}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants.fadeIn}
        transition={{ duration, delay }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
FadeIn.displayName = 'FadeIn';

export const SlideIn = forwardRef<HTMLDivElement, BaseMotionProps & { direction?: 'up' | 'down' }>(
  ({ children, delay = 0, direction = 'up', className, ...props }, ref) => {
    const shouldReduce = useReducedMotion();

    if (shouldReduce) {
      return <div className={className}>{children}</div>;
    }

    const variant = direction === 'up' ? variants.slideUp : variants.slideDown;

    return (
      <motion.div
        ref={ref}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variant}
        transition={{ ...variant.transition, delay }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
SlideIn.displayName = 'SlideIn';

export const ScaleIn = forwardRef<HTMLDivElement, BaseMotionProps>(
  ({ children, delay = 0, className, ...props }, ref) => {
    const shouldReduce = useReducedMotion();

    if (shouldReduce) {
      return <div className={className}>{children}</div>;
    }

    return (
      <motion.div
        ref={ref}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants.scaleIn}
        transition={{ ...variants.scaleIn.transition, delay }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
ScaleIn.displayName = 'ScaleIn';

export const StaggerContainer = forwardRef<HTMLDivElement, BaseMotionProps>(
  ({ children, delay = 0, className, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants.staggerContainer}
        transition={{ delayChildren: delay, staggerChildren: 0.1 }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
StaggerContainer.displayName = 'StaggerContainer';
