'use client';

import { Link, useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/stores/auth-store';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
} from '@english-learning/ui';
import { BookOpen, Check, Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { toast } from 'sonner';

// Social login button icons (SVG)
const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24">
    <title>Google</title>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="#1877F2">
    <title>Facebook</title>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const XIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
    <title>X (Twitter)</title>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function RegisterPage() {
  const t = useTranslations('auth');
  const [showPassword, setShowPassword] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');

  useEffect(() => {
    // Only prefetch dashboard if no callback, otherwise prefetch callback?
    router.prefetch(callbackUrl || '/dashboard');
  }, [router, callbackUrl]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error(t('registerForm.passwordMismatch'));
      return;
    }

    let captchaToken: string | undefined;

    if (process.env.NEXT_PUBLIC_DISABLE_CAPTCHA === 'true') {
      console.warn('⚠️ Captcha verification disabled by env');
      captchaToken = 'BYPASS_CAPTCHA';
    } else {
      if (!executeRecaptcha) {
        toast.error('ReCAPTCHA is not ready');
        return;
      }

      try {
        captchaToken = await executeRecaptcha('register');
      } catch (_error) {
        toast.error('Captcha verification failed');
        return;
      }
    }

    const success = await register(email, password, name, captchaToken);
    if (success) {
      setIsRedirecting(true);
      toast.success(t('registerForm.success'));
      router.push(callbackUrl || '/dashboard');
    } else {
      toast.error(t('registerForm.error'));
    }
  };

  const handleSocialLogin = (provider: string) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    window.location.href = `${apiUrl}/api/auth/${provider.toLowerCase()}`;
  };

  const benefits = [
    t('benefits.noCreditCard'),
    t('benefits.personalizedPaths'),
    t('benefits.spacedRepetition'),
    t('benefits.dailyStreaks'),
    t('benefits.accessAllSets'),
  ];

  return (
    <div className="w-full max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
      {/* Left side - Benefits */}
      <div className="hidden lg:block space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 bg-green-500/10 px-4 py-2 rounded-full">
            <Sparkles className="h-4 w-4 text-green-600" />
            <span className="text-sm font-semibold text-green-600">{t('benefits.startFree')}</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{t('benefits.registerTitle')}</h1>
          <p className="text-lg text-muted-foreground">{t('benefits.registerSubtitle')}</p>
        </div>

        <div className="space-y-4">
          {benefits.map((benefit) => (
            <div key={benefit} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                <Check className="h-4 w-4 text-green-600" />
              </div>
              <span className="text-muted-foreground">{benefit}</span>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-primary/5 to-purple-500/5 border border-primary/20 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-4xl">🎯</div>
            <div>
              <h3 className="font-semibold mb-1">{t('benefits.learnSmarter')}</h3>
              <p className="text-sm text-muted-foreground">{t('benefits.aiPowered')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Register Form */}
      <Card className="shadow-xl border-2 w-full">
        <CardHeader className="text-center pb-2 px-4 sm:px-6">
          <div className="mx-auto w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-3 sm:mb-4 shadow-lg shadow-primary/20">
            <BookOpen className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
          </div>
          <CardTitle className="text-xl sm:text-2xl">{t('registerForm.title')}</CardTitle>
          <CardDescription className="text-sm">{t('registerForm.description')}</CardDescription>
        </CardHeader>

        {/* Social Login Buttons */}
        <CardContent className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('Google')}
            >
              <GoogleIcon />
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('Facebook')}
            >
              <FacebookIcon />
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('Twitter')}
            >
              <XIcon />
            </Button>
          </div>

          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-4 text-xs text-muted-foreground">
              {t('social.or')}
            </span>
          </div>
        </CardContent>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-3 sm:space-y-4 pt-0 px-4 sm:px-6">
            <div className="space-y-2">
              <Label htmlFor="name">{t('registerForm.name')}</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder={t('registerForm.namePlaceholder')}
                  className="pl-10"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t('registerForm.email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder={t('registerForm.emailPlaceholder')}
                  className="pl-10"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('registerForm.password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('registerForm.passwordPlaceholder')}
                  className="pl-10 pr-10"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">{t('registerForm.passwordHint')}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('registerForm.confirmPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('registerForm.confirmPasswordPlaceholder')}
                  className="pl-10"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 sm:gap-4 px-4 sm:px-6 pb-4 sm:pb-6">
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading || isRedirecting}
            >
              {isLoading || isRedirecting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {t('registerForm.submit')}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              {t('registerForm.hasAccount')}{' '}
              <Link href="/login" className="text-primary hover:underline font-medium">
                {t('loginLink')}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
