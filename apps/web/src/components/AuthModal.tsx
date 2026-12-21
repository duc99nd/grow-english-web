'use client';

import { useMediaQuery } from '@/hooks/use-media-query';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@english-learning/ui';
import { LogIn, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message?: string;
}

export function AuthModal({ open, onOpenChange, message }: AuthModalProps) {
  const router = useRouter();
  const t = useTranslations('authModal');
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const handleLogin = () => {
    router.push('/login?redirect=/vocabulary');
    onOpenChange(false);
  };

  const handleRegister = () => {
    router.push('/register?redirect=/vocabulary');
    onOpenChange(false);
  };

  const AuthContent = (
    <div className="space-y-4 pt-4 px-4 pb-4 md:px-0 md:pb-0">
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
        <h4 className="font-semibold mb-2 text-sm">{t('featuresTitle')}</h4>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>{t('features.progress')}</li>
          <li>{t('features.srs')}</li>
          <li>{t('features.streaks')}</li>
          <li>{t('features.sets')}</li>
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={handleRegister} className="gap-2 w-full">
          <UserPlus className="h-4 w-4" />
          {t('buttons.register')}
        </Button>
        <Button onClick={handleLogin} className="gap-2 w-full">
          <LogIn className="h-4 w-4" />
          {t('buttons.login')}
        </Button>
      </div>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">{t('title')}</DialogTitle>
            <DialogDescription className="text-center pt-2">
              {message || t('defaultMessage')}
            </DialogDescription>
          </DialogHeader>
          {AuthContent}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-2xl font-bold text-center">{t('title')}</DrawerTitle>
          <DrawerDescription className="text-center pt-2">
            {message || t('defaultMessage')}
          </DrawerDescription>
        </DrawerHeader>
        {AuthContent}
        <DrawerFooter className="pt-2">
          {/* Footer content included in AuthContent, extra padding here if needed */}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
