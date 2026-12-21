'use client';

import { useQuickLookupStore } from '@/stores/quick-lookup-store';
import { Button } from '@english-learning/ui';
import { BookOpen } from 'lucide-react';
import { useEffect, useState } from 'react';

export function QuickLookupButton() {
  const { isOpen, toggle, savedWords } = useQuickLookupStore();
  const [pulse, setPulse] = useState(false);

  // Pulse animation on first render
  useEffect(() => {
    const timer = setTimeout(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 2000);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Button
      size="icon"
      className={`
        fixed bottom-6 right-6 z-[9998] h-14 w-14 rounded-full shadow-lg
        transition-all duration-300 hover:scale-110
        ${pulse ? 'animate-pulse' : ''}
        ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}
      `}
      onClick={toggle}
      aria-label="Quick Lookup"
    >
      <BookOpen className="h-6 w-6" />
      {savedWords.length > 0 && (
        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-medium">
          {savedWords.length > 9 ? '9+' : savedWords.length}
        </span>
      )}
    </Button>
  );
}
