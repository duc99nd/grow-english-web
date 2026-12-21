'use client';

import { Badge } from '@english-learning/ui';
import { Clock } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface ExamTimerProps {
  totalSeconds: number;
  onTimeUp?: () => void;
  onTick?: (remainingSeconds: number) => void;
  isPaused?: boolean;
  className?: string;
}

export function ExamTimer({
  totalSeconds,
  onTimeUp,
  onTick,
  isPaused = false,
  className = '',
}: ExamTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        const newValue = prev - 1;
        onTick?.(newValue);

        if (newValue <= 0) {
          clearInterval(interval);
          onTimeUp?.();
          return 0;
        }
        return newValue;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, onTimeUp, onTick]);

  const formatTime = useCallback((seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getTimerColor = useCallback(() => {
    const percentRemaining = (remainingSeconds / totalSeconds) * 100;
    if (percentRemaining <= 10) return 'destructive';
    if (percentRemaining <= 25) return 'warning';
    return 'default';
  }, [remainingSeconds, totalSeconds]);

  const isLowTime = remainingSeconds <= totalSeconds * 0.1;
  const isWarningTime = remainingSeconds <= totalSeconds * 0.25;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Badge
        variant={getTimerColor() as 'default' | 'destructive'}
        className={`text-base font-mono px-3 py-1.5 ${isLowTime ? 'animate-pulse' : ''}`}
      >
        <Clock className={`h-4 w-4 mr-2 ${isWarningTime ? 'text-orange-500' : ''}`} />
        {formatTime(remainingSeconds)}
      </Badge>
    </div>
  );
}

// Mini timer for inline use
export function MiniTimer({
  seconds,
  showIcon = true,
  className = '',
}: {
  seconds: number;
  showIcon?: boolean;
  className?: string;
}) {
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <span className={`font-mono text-muted-foreground ${className}`}>
      {showIcon && <Clock className="h-3 w-3 inline mr-1" />}
      {formatTime(seconds)}
    </span>
  );
}
