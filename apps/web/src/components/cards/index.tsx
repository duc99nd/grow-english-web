'use client';

import { cn } from '@english-learning/ui';
import { type VariantProps, cva } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';

const cardVariants = cva('rounded-2xl border transition-all duration-300', {
  variants: {
    variant: {
      default: 'bg-card text-card-foreground shadow-card hover:shadow-card-hover',
      elevated: 'bg-card text-card-foreground shadow-lg hover:shadow-xl hover:-translate-y-1',
      outlined: 'bg-transparent border-2 hover:bg-muted/50',
      gradient: 'bg-gradient-card border-0 shadow-lg hover:shadow-xl',
      skill: 'bg-card text-card-foreground shadow-card hover:shadow-lg hover:-translate-y-1',
      feature: 'bg-card text-card-foreground p-6 hover:shadow-lg hover:-translate-y-0.5',
      testimonial: 'bg-card text-card-foreground p-6 shadow-soft',
    },
    padding: {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-4 sm:p-6',
      lg: 'p-5 sm:p-8',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'md',
  },
});

interface SkillCardProps extends VariantProps<typeof cardVariants> {
  icon: LucideIcon;
  title: string;
  description: string;
  color: 'listening' | 'speaking' | 'reading' | 'writing';
  className?: string; // Add className prop
}

export function SkillCard({ icon: Icon, title, description, color, className }: SkillCardProps) {
  const colorClasses = {
    listening: 'bg-skill-listening/10 text-skill-listening border-skill-listening/20',
    speaking: 'bg-skill-speaking/10 text-skill-speaking border-skill-speaking/20',
    reading: 'bg-skill-reading/10 text-skill-reading border-skill-reading/20',
    writing: 'bg-skill-writing/10 text-skill-writing border-skill-writing/20',
  };

  const iconBgClasses = {
    listening: 'bg-skill-listening',
    speaking: 'bg-skill-speaking',
    reading: 'bg-skill-reading',
    writing: 'bg-skill-writing',
  };

  return (
    <div
      className={cn(
        cardVariants({ variant: 'skill', padding: 'lg' }),
        colorClasses[color],
        'group cursor-pointer h-full flex flex-col items-center text-center',
        className
      )}
    >
      <div
        className={cn(
          'w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-md transition-transform group-hover:scale-110',
          iconBgClasses[color]
        )}
      >
        <Icon className="h-7 w-7 text-white" />
      </div>
      <h3 className="text-xl font-semibold mb-2 group-hover:text-foreground transition-colors">
        {title}
      </h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({ icon: Icon, title, description, className }: FeatureCardProps) {
  return (
    <div
      className={cn(cardVariants({ variant: 'feature' }), 'group cursor-pointer h-full', className)}
    >
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 transition-all group-hover:bg-primary group-hover:shadow-lg">
        <Icon className="h-6 w-6 text-primary transition-colors group-hover:text-primary-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

interface StepCardProps {
  step: number;
  title: string;
  description: string;
  className?: string;
}

export function StepCard({ step, title, description, className }: StepCardProps) {
  return (
    <div className={cn('text-center group h-full', className)}>
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-info text-primary-foreground text-2xl font-bold flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
        {step}
      </div>
      <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
  rating?: number;
  className?: string;
}

export function TestimonialCard({
  quote,
  author,
  role,
  avatar,
  rating = 5,
  className,
}: TestimonialCardProps) {
  return (
    <div
      className={cn(
        cardVariants({ variant: 'testimonial' }),
        'hover:shadow-lg hover:-translate-y-1 transition-all h-full flex flex-col',
        className
      )}
    >
      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((starNum) => (
          <svg
            key={starNum}
            aria-hidden="true"
            className={cn(
              'w-5 h-5 transition-transform',
              starNum <= rating ? 'text-warning hover:scale-110' : 'text-muted'
            )}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <p className="text-foreground mb-4 italic flex-grow">"{quote}"</p>
      <div className="flex items-center gap-3 mt-auto">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-primary-foreground font-semibold">
          {avatar || author.charAt(0)}
        </div>
        <div>
          <p className="font-semibold text-sm">{author}</p>
          <p className="text-muted-foreground text-xs">{role}</p>
        </div>
      </div>
    </div>
  );
}

interface CourseCardProps {
  title: string;
  description?: string;
  level: string;
  duration: string;
  lessons?: number;
  image?: string;
  tags?: string[];
  rating?: number;
  isFree?: boolean;
  className?: string;
  layout?: 'grid' | 'list';
}

export function CourseCard({
  title,
  description,
  level,
  duration,
  lessons,
  image,
  tags = [],
  rating,
  isFree = true,
  className,
  layout = 'grid',
}: CourseCardProps) {
  if (layout === 'list') {
    return (
      <div
        className={cn(
          cardVariants({ variant: 'elevated', padding: 'none' }),
          'overflow-hidden group flex flex-row h-40 md:h-48',
          className
        )}
      >
        <div className="w-1/3 max-w-[280px] bg-muted relative overflow-hidden shrink-0">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-info/20 flex items-center justify-center">
              <span className="text-4xl">📚</span>
            </div>
          )}
          {isFree && (
            <span className="absolute top-2 left-2 bg-success text-success-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
              FREE
            </span>
          )}
        </div>
        <div className="p-4 flex flex-col flex-grow min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
              {level}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
              <svg
                className="w-3.5 h-3.5 text-warning"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {rating || 0}
            </span>
          </div>
          <h3 className="font-semibold mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2 md:line-clamp-3 flex-grow">
              {description}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
            <div className="flex items-center gap-3">
              <span>{duration}</span>
              {lessons && <span>{lessons} lessons</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        cardVariants({ variant: 'elevated', padding: 'none' }),
        'overflow-hidden group h-full flex flex-col',
        className
      )}
    >
      <div className="aspect-video bg-muted relative overflow-hidden shrink-0">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-info/20 flex items-center justify-center">
            <span className="text-4xl">📚</span>
          </div>
        )}
        {isFree && (
          <span className="absolute top-3 left-3 bg-success text-success-foreground text-xs font-semibold px-2 py-1 rounded-md">
            FREE
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {level}
          </span>
          {tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-grow">{description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
          <span>{duration}</span>
          {lessons && <span>{lessons} lessons</span>}
          {rating && (
            <span className="flex items-center gap-1">
              <svg
                className="w-4 h-4 text-warning"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {rating}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  className?: string;
}

export function StatCard({ label, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <div className={cn(cardVariants({ variant: 'default', padding: 'md' }), className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {trend && (
            <p
              className={cn(
                'text-xs mt-1 flex items-center gap-1',
                trend.isPositive ? 'text-success' : 'text-destructive'
              )}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
