import { cn } from '@/lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import * as React from 'react';

const animeButtonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:translate-y-[4px] active:shadow-none select-none',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[0_4px_0_0_hsl(217,91%,45%)] hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground shadow-[0_4px_0_0_hsl(0,84%,40%)] hover:bg-destructive/90',
        outline:
          'border-2 border-input bg-background shadow-[0_4px_0_0_hsl(214,32%,85%)] hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground shadow-[0_4px_0_0_hsl(214,32%,80%)] hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground active:translate-y-0 active:shadow-none',
        link: 'text-primary underline-offset-4 hover:underline active:translate-y-0 active:shadow-none',
        success:
          'bg-success text-success-foreground shadow-[0_4px_0_0_hsl(160,84%,29%)] hover:bg-success/90',
        warning:
          'bg-warning text-warning-foreground shadow-[0_4px_0_0_hsl(38,92%,40%)] hover:bg-warning/90',
        info: 'bg-info text-info-foreground shadow-[0_4px_0_0_hsl(199,89%,38%)] hover:bg-info/90',
      },
      size: {
        default: 'h-11 px-4 py-2',
        sm: 'h-9 rounded-lg px-3',
        lg: 'h-14 rounded-2xl px-8 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface AnimeButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof animeButtonVariants> {
  asChild?: boolean;
}

const AnimeButton = React.forwardRef<HTMLButtonElement, AnimeButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(animeButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
AnimeButton.displayName = 'AnimeButton';

export { AnimeButton, animeButtonVariants };
