import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type MascotState = 'happy' | 'sad' | 'thinking' | 'waving' | 'teaching';
type MascotSize = 'sm' | 'md' | 'lg' | 'xl';

interface SeedyMascotProps {
  state?: MascotState;
  size?: MascotSize;
  className?: string;
  animate?: boolean;
}

const sizeMap: Record<MascotSize, number> = {
  sm: 48,
  md: 96,
  lg: 128,
  xl: 192,
};

const MascotArt = ({ state, size }: { state: MascotState; size: number }) => {
  const color = {
    happy: '#22c55e',
    sad: '#3b82f6',
    thinking: '#f59e0b',
    waving: '#ec4899',
    teaching: '#8b5cf6',
  }[state];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-lg"
      role="img"
      aria-label={`Seedy Mascot - ${state}`}
    >
      <title>Seedy Mascot - {state}</title>
      {/* Body - Seed Shape */}
      <motion.path
        d="M50 5C50 5 90 40 90 65C90 84.33 74.33 100 50 100C25.67 100 10 84.33 10 65C10 40 50 5 50 5Z"
        fill={color}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{
          repeat: Number.POSITIVE_INFINITY,
          repeatType: 'reverse',
          duration: 2,
          ease: 'easeInOut',
        }}
      />

      {/* Face Base */}
      <circle cx="35" cy="60" r="5" fill="black" fillOpacity="0.7" />
      <circle cx="65" cy="60" r="5" fill="black" fillOpacity="0.7" />

      {/* Mouth based on state */}
      {state === 'happy' && (
        <path
          d="M35 75 Q50 85 65 75"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {state === 'sad' && (
        <path
          d="M35 80 Q50 70 65 80"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {state === 'thinking' && (
        <line
          x1="40"
          y1="75"
          x2="60"
          y2="75"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      {state === 'waving' && (
        <path
          d="M35 75 Q50 85 65 75"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {state === 'teaching' && <circle cx="50" cy="75" r="5" fill="black" fillOpacity="0.5" />}

      {/* Leaf on top */}
      <motion.path
        d="M50 5C50 5 30 -10 20 10C10 30 50 20 50 20"
        fill="#4ade80"
        stroke="#166534"
        strokeWidth="2"
        initial={{ rotate: -5 }}
        animate={{ rotate: 5 }}
        transition={{
          repeat: Number.POSITIVE_INFINITY,
          repeatType: 'reverse',
          duration: 1.5,
          ease: 'easeInOut',
        }}
      />
    </svg>
  );
};

export function SeedyMascot({
  state = 'happy',
  size = 'md',
  className,
  animate = true,
}: SeedyMascotProps) {
  const pixelSize = sizeMap[size];

  const variants = {
    hidden: { opacity: 0, scale: 0.8, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.8, y: -20 },
  };

  return (
    <motion.div
      className={cn('relative flex items-center justify-center', className)}
      initial={animate ? 'hidden' : 'visible'}
      animate="visible"
      exit="exit"
      variants={variants}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <MascotArt state={state} size={pixelSize} />
    </motion.div>
  );
}
