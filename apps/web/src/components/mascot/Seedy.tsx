'use client';

import { type TargetAndTransition, type Transition, motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

export type SeedyState =
  | 'happy'
  | 'sad'
  | 'thinking'
  | 'teaching'
  | 'waving'
  | 'cheering'
  | 'sleeping';

interface SeedyProps {
  state?: SeedyState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  message?: string;
  animate?: boolean;
  className?: string;
}

// Emoji-based mascot (can be replaced with actual illustrations later)
const SEEDY_EMOJI_MAP: Record<SeedyState, string> = {
  happy: '🌱😊',
  sad: '🌱😢',
  thinking: '🌱🤔',
  teaching: '🌱📚',
  waving: '🌱👋',
  cheering: '🌱🎉',
  sleeping: '🌱😴',
};

const SEEDY_MESSAGES: Record<SeedyState, string[]> = {
  happy: [
    'Tuyệt vời! Bạn làm tốt lắm! 🎊',
    'Cố lên, bạn đang tiến bộ! 💪',
    'Hôm nay học được nhiều thứ hay! ✨',
  ],
  sad: [
    'Đừng lo, ngày mai sẽ tốt hơn! 🌈',
    'Mọi người đều có lúc khó khăn 💙',
    'Hãy thử lại nhé! 🔄',
  ],
  thinking: ['Đang suy nghĩ... 🧠', 'Để mình tìm hiểu thêm... 🔍', 'Hmm, thú vị đấy... 💭'],
  teaching: ['Bạn có biết không? 📖', 'Đây là một mẹo hay! 💡', 'Hãy nhớ điều này nhé! ✏️'],
  waving: ['Xin chào! 👋', 'Chào mừng bạn đến với Grow English! 🌟', 'Rất vui được gặp bạn! 😄'],
  cheering: ['Bạn thật tuyệt vời! 🏆', 'Quá xuất sắc! Champion! 🥇', 'Streak đẹp lắm! 🔥'],
  sleeping: [
    'Zzz... Nhớ học bài nhé... 😴',
    'Mình đợi bạn quay lại! 💤',
    'Nghỉ ngơi rồi quay lại nha! 🌙',
  ],
};

const SIZE_MAP = {
  sm: { container: 'w-16 h-16', text: 'text-2xl', message: 'text-xs' },
  md: { container: 'w-24 h-24', text: 'text-4xl', message: 'text-sm' },
  lg: { container: 'w-32 h-32', text: 'text-5xl', message: 'text-base' },
  xl: { container: 'w-48 h-48', text: 'text-7xl', message: 'text-lg' },
};

const ANIMATIONS: Record<SeedyState, { animate: TargetAndTransition; transition: Transition }> = {
  happy: {
    animate: { scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] },
    transition: { duration: 0.6, repeat: Number.POSITIVE_INFINITY, repeatDelay: 2 },
  },
  sad: {
    animate: { y: [0, 5, 0] },
    transition: { duration: 2, repeat: Number.POSITIVE_INFINITY },
  },
  thinking: {
    animate: { rotate: [0, 10, -10, 0] },
    transition: { duration: 2, repeat: Number.POSITIVE_INFINITY },
  },
  teaching: {
    animate: { y: [0, -5, 0] },
    transition: { duration: 1, repeat: Number.POSITIVE_INFINITY },
  },
  waving: {
    animate: { rotate: [0, 20, -20, 20, 0] },
    transition: { duration: 1.5, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1 },
  },
  cheering: {
    animate: { scale: [1, 1.2, 1], y: [0, -10, 0] },
    transition: { duration: 0.5, repeat: Number.POSITIVE_INFINITY, repeatDelay: 0.5 },
  },
  sleeping: {
    animate: { scale: [1, 1.05, 1] },
    transition: { duration: 3, repeat: Number.POSITIVE_INFINITY },
  },
};

export function Seedy({
  state = 'happy',
  size = 'md',
  message,
  animate = true,
  className = '',
}: SeedyProps) {
  const shouldReduce = useReducedMotion();
  const sizeStyles = SIZE_MAP[size];
  const animation = ANIMATIONS[state];

  const displayMessage = useMemo(() => {
    if (message) return message;
    const messages = SEEDY_MESSAGES[state];
    return messages[Math.floor(Math.random() * messages.length)];
  }, [message, state]);

  const emoji = SEEDY_EMOJI_MAP[state];

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      {/* Seedy Character */}
      <motion.div
        className={`${sizeStyles.container} flex items-center justify-center rounded-full bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/30 shadow-lg`}
        animate={animate && !shouldReduce ? animation.animate : undefined}
        transition={animate && !shouldReduce ? animation.transition : undefined}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className={sizeStyles.text} role="img" aria-label={`Seedy ${state}`}>
          {emoji}
        </span>
      </motion.div>

      {/* Message Bubble */}
      {displayMessage && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${sizeStyles.message} max-w-[200px] text-center px-4 py-2 bg-card border rounded-2xl rounded-tl-none shadow-sm`}
        >
          {displayMessage}
        </motion.div>
      )}
    </div>
  );
}

// Preset components for common use cases
export function SeedyEmpty({ message }: { message?: string }) {
  return <Seedy state="thinking" size="lg" message={message || 'Chưa có dữ liệu nào ở đây...'} />;
}

export function SeedyLoading({ message }: { message?: string }) {
  return <Seedy state="thinking" size="md" message={message || 'Đang tải...'} />;
}

export function SeedySuccess({ message }: { message?: string }) {
  return <Seedy state="cheering" size="lg" message={message || 'Tuyệt vời! Bạn làm tốt lắm!'} />;
}

export function SeedyError({ message }: { message?: string }) {
  return <Seedy state="sad" size="lg" message={message || 'Có lỗi xảy ra, thử lại nhé!'} />;
}

export function SeedyWelcome({ name }: { name?: string }) {
  return (
    <Seedy
      state="waving"
      size="xl"
      message={name ? `Chào ${name}! Hôm nay học gì nào?` : 'Chào bạn! Hôm nay học gì nào?'}
    />
  );
}
