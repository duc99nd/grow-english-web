import { Link } from '@/i18n/routing';
import { BookOpen } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const sizes = {
    sm: { container: 'w-8 h-8', icon: 'h-4 w-4', text: 'text-lg' },
    md: { container: 'w-9 h-9', icon: 'h-5 w-5', text: 'text-xl' },
    lg: { container: 'w-10 h-10', icon: 'h-6 w-6', text: 'text-2xl' },
  };

  const s = sizes[size];

  return (
    <Link href="/" className={`flex items-center gap-2 group ${className}`}>
      <div
        className={`relative ${s.container} rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-shadow`}
      >
        <BookOpen className={`${s.icon} text-white`} />
      </div>
      {showText && (
        <span className={`${s.text} font-bold text-foreground`}>
          Grow<span className="text-primary">English</span>
        </span>
      )}
    </Link>
  );
}

// SVG version for favicon
export function LogoSvg({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>GrowEnglish Logo</title>
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#logoGradient)" />
      {/* Book icon paths */}
      <path
        d="M16 8v16M16 8c-2 0-5 0.5-7 2v14c2-1.5 5-2 7-2M16 8c2 0 5 0.5 7 2v14c-2-1.5-5-2-7-2"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
