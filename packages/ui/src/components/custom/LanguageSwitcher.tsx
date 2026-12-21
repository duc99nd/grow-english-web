import { Globe } from 'lucide-react';
import { Button } from '../ui/button';

interface LanguageSwitcherProps {
  currentLocale: string;
  onLocaleChange: (newLocale: string) => void;
}

export function LanguageSwitcher({ currentLocale, onLocaleChange }: LanguageSwitcherProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onLocaleChange(currentLocale === 'en' ? 'vi' : 'en')}
      className="gap-1.5 font-medium hover:text-primary hover:bg-primary/10"
    >
      <Globe className="h-4 w-4" />
      <span className="uppercase">{currentLocale}</span>
    </Button>
  );
}
