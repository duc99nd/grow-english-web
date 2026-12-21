import { AnimeButton } from '@/components/ui/anime-button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface StepWelcomeProps {
  name: string;
  onUpdate: (data: { name: string }) => void;
  onNext: () => void;
}

export function StepWelcome({ name, onUpdate, onNext }: StepWelcomeProps) {
  const [error, setError] = useState('');

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name.trim()) {
      setError('Please tell us your name!');
      return;
    }
    onNext();
  };

  return (
    <motion.div
      className="flex flex-col items-center text-center gap-6 w-full max-w-sm"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-primary">Hi there! 👋</h1>
        <p className="text-muted-foreground text-lg">
          I'm Seedy. I'm here to help you grow your English skills.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-4 pt-4">
        <div className="space-y-2 text-left">
          <label htmlFor="user-name" className="text-sm font-bold ml-1">
            What should I call you?
          </label>
          <Input
            id="user-name"
            placeholder="Your name"
            value={name}
            onChange={(e) => {
              onUpdate({ name: e.target.value });
              setError('');
            }}
            className="text-lg py-6 rounded-xl border-2 focus-visible:ring-offset-0"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm pl-1 font-medium">{error}</p>}
        </div>

        <AnimeButton type="submit" size="lg" className="w-full text-lg mt-4">
          Nice to meet you! →
        </AnimeButton>
      </form>
    </motion.div>
  );
}
