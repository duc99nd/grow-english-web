'use client';

import { cn } from '@english-learning/ui';
import { AnimatePresence, motion } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

interface ThemeToggleProps {
  variant?: 'button' | 'dropdown' | 'switch';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showLabel?: boolean;
}

const sizeMap = {
  sm: { icon: 'w-4 h-4', button: 'p-1.5' },
  md: { icon: 'w-5 h-5', button: 'p-2' },
  lg: { icon: 'w-6 h-6', button: 'p-2.5' },
};

export function ThemeToggle({
  variant = 'button',
  size = 'md',
  className,
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn(sizeMap[size].button, 'rounded-lg bg-muted animate-pulse', className)} />
    );
  }

  const currentIcon = resolvedTheme === 'dark' ? Moon : Sun;
  const Icon = currentIcon;

  // Simple button toggle (light <-> dark)
  if (variant === 'button') {
    return (
      <motion.button
        type="button"
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        className={cn(
          'rounded-lg bg-muted hover:bg-muted/80 transition-colors',
          sizeMap[size].button,
          'flex items-center gap-2',
          className
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle theme"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={resolvedTheme}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Icon className={sizeMap[size].icon} />
          </motion.div>
        </AnimatePresence>
        {showLabel && (
          <span className="text-sm">{resolvedTheme === 'dark' ? 'Dark' : 'Light'}</span>
        )}
      </motion.button>
    );
  }

  // Dropdown with system option
  if (variant === 'dropdown') {
    const themes = [
      { value: 'light', label: 'Light', icon: Sun },
      { value: 'dark', label: 'Dark', icon: Moon },
      { value: 'system', label: 'System', icon: Monitor },
    ];

    return (
      <div className="relative">
        <motion.button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'rounded-lg bg-muted hover:bg-muted/80 transition-colors',
            sizeMap[size].button,
            'flex items-center gap-2',
            className
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Icon className={sizeMap[size].icon} />
          {showLabel && <span className="text-sm">{theme}</span>}
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
                onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
                role="button"
                tabIndex={0}
                aria-label="Close theme menu"
              />

              {/* Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 top-full mt-2 z-50 bg-popover border rounded-lg shadow-lg overflow-hidden min-w-[120px]"
              >
                {themes.map(({ value, label, icon: ItemIcon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setTheme(value);
                      setIsOpen(false);
                    }}
                    className={cn(
                      'w-full px-3 py-2 flex items-center gap-2 hover:bg-muted transition-colors text-sm',
                      theme === value && 'bg-muted'
                    )}
                  >
                    <ItemIcon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Switch variant (iOS style)
  if (variant === 'switch') {
    const isDark = resolvedTheme === 'dark';

    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className={cn(
          'relative inline-flex h-8 w-14 items-center rounded-full transition-colors',
          isDark ? 'bg-primary' : 'bg-muted',
          className
        )}
      >
        <motion.div
          className="absolute left-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm"
          animate={{ x: isDark ? 24 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={resolvedTheme}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {isDark ? (
                <Moon className="w-4 h-4 text-primary" />
              ) : (
                <Sun className="w-4 h-4 text-yellow-500" />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </button>
    );
  }

  return null;
}
