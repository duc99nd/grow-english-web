'use client';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@english-learning/ui';
import { Sprout } from 'lucide-react';

interface SeedsDisplayProps {
  seeds: number;
  className?: string;
  showLabel?: boolean;
}

export function SeedsDisplay({ seeds, className = '', showLabel = false }: SeedsDisplayProps) {
  const formattedSeeds = seeds >= 1000 ? `${(seeds / 1000).toFixed(1)}k` : seeds.toString();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-700 font-medium ${className}`}
          >
            <Sprout className="w-4 h-4" />
            <span>{formattedSeeds}</span>
            {showLabel && <span className="text-xs text-green-600">seeds</span>}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{seeds.toLocaleString()} Seeds 🌱</p>
          <p className="text-xs text-muted-foreground">Earn by playing games!</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
