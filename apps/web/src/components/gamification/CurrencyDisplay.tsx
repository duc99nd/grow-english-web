import { AnimeButton } from '@/components/ui/anime-button';
import { cn } from '@/lib/utils';
import { Sprout } from 'lucide-react';
import Link from 'next/link';

interface CurrencyDisplayProps {
  amount: number;
  className?: string;
}

export function CurrencyDisplay({ amount, className }: CurrencyDisplayProps) {
  return (
    <Link href="/shop" passHref>
      <AnimeButton
        variant="outline"
        size="sm"
        className={cn(
          'group gap-2 text-emerald-600 border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50',
          className
        )}
      >
        <Sprout className="w-4 h-4 text-emerald-500 fill-emerald-500" />
        <span className="font-bold">{amount}</span>
      </AnimeButton>
    </Link>
  );
}
