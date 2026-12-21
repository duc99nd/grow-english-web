'use client';

import type { VocabularyWord } from '@/hooks/use-vocabulary';
import { cn } from '@english-learning/ui';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useState } from 'react';

interface FlashcardProps {
  word: VocabularyWord;
  isFlipped: boolean;
  onFlip: () => void;
}

export function Flashcard({ word, isFlipped, onFlip }: FlashcardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(true);
    // Use Web Speech API for TTS
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = 'en-US';
    utterance.onend = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="relative w-full max-w-md aspect-[3/4] perspective-1000 group">
      {/* Anime speed lines effect background (optional, subtle) */}
      <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full" />

      <motion.button
        className={cn(
          'w-full h-full relative preserve-3d cursor-pointer text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 rounded-3xl'
        )}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25, mass: 1.2 }}
        onClick={onFlip}
        whileHover={{ scale: 1.02, rotate: 1 }}
        whileTap={{ scale: 0.98 }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onFlip();
          }
        }}
        aria-label="Flip flashcard"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front - "Card Captor" Style */}
        <div className="absolute inset-0 backface-hidden" style={{ backfaceVisibility: 'hidden' }}>
          <div className="w-full h-full bg-white border-[6px] border-indigo-500 rounded-3xl shadow-[8px_8px_0px_0px_#6366f1] flex flex-col items-center justify-center p-6 text-center overflow-hidden relative isolate">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#e0e7ff_1px,transparent_1px)] [background-size:16px_16px] opacity-50" />
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-50 to-transparent -z-10" />

            {/* Mascot / Badge */}
            <div className="absolute top-4 right-4 animate-bounce-slow">
              <span className="inline-block bg-yellow-400 border-2 border-black text-black text-xs font-black px-2 py-1 rounded shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -rotate-6">
                LEVEL UP!
              </span>
            </div>

            {/* Content */}
            <div className="mt-8 mb-4 relative">
              <span className="inline-block text-xs font-black text-indigo-400 uppercase tracking-[0.2em] mb-2 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                VOCABULARY
              </span>
              <h2 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 to-purple-600 drop-shadow-sm break-words max-w-full leading-tight">
                {word.word}
              </h2>
            </div>

            <div className="flex flex-col items-center gap-4 mb-8 w-full max-w-[80%]">
              <div className="flex items-center gap-2 bg-slate-900/5 backdrop-blur-sm border border-slate-900/10 px-4 py-2 rounded-xl w-full justify-center">
                <span className="text-slate-600 font-mono text-lg font-bold">
                  {word.pronunciation}
                </span>
              </div>

              <button
                type="button"
                onClick={handlePlayAudio}
                className={cn(
                  'group/btn relative w-12 h-12 flex items-center justify-center bg-indigo-500 rounded-full border-2 border-indigo-600 shadow-[0px_4px_0px_0px_#3730a3] active:shadow-none active:translate-y-[4px] transition-all',
                  isPlaying && 'bg-indigo-400 translate-y-[2px] shadow-[0px_2px_0px_0px_#3730a3]'
                )}
              >
                <Volume2 className="h-6 w-6 text-white group-hover/btn:scale-110 transition-transform" />
              </button>
            </div>

            <p className="text-xs font-bold text-indigo-300 mt-auto flex items-center gap-1 uppercase tracking-wider">
              <span className="text-xl">↺</span> Click to Flip
            </p>
          </div>
        </div>

        {/* Back - "RPG Stat Sheet" Style */}
        <div
          className="absolute inset-0 backface-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="w-full h-full bg-slate-900 border-[6px] border-slate-800 rounded-3xl shadow-[8px_8px_0px_0px_#1e293b] flex flex-col p-6 text-left relative overflow-hidden isolate">
            {/* Tech Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 -z-10" />

            {/* Header */}
            <div className="flex items-start justify-between mb-6 border-b-2 border-slate-700 pb-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">
                  TRANSLATION
                </span>
                <h3 className="text-3xl font-black text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]">
                  {word.translation}
                </h3>
              </div>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded border border-slate-600 uppercase">
                {word.type}
              </span>
            </div>

            {/* RPG Text Box - Definition */}
            <div className="bg-slate-800/80 border-2 border-slate-600 rounded-xl p-4 mb-3 shadow-inner relative">
              <div className="absolute -top-3 left-3 bg-slate-900 border border-slate-600 text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                Definition
              </div>
              <p className="font-medium text-slate-200 leading-relaxed text-sm">
                {word.definition}
              </p>
            </div>

            {/* RPG Text Box - Example */}
            <div className="bg-indigo-900/30 border-2 border-indigo-500/30 rounded-xl p-4 mt-auto relative">
              <div className="absolute -top-3 left-3 bg-slate-900 border border-indigo-500/30 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                Example
              </div>
              <p className="italic text-indigo-100 font-medium text-sm">"{word.example}"</p>
            </div>

            {/* Footer Decoration */}
            <div className="absolute bottom-2 right-4 flex gap-1 opacity-50">
              <div className="w-2 h-2 rounded-full bg-slate-600" />
              <div className="w-2 h-2 rounded-full bg-slate-600" />
              <div className="w-2 h-2 rounded-full bg-slate-600" />
            </div>
          </div>
        </div>
      </motion.button>
    </div>
  );
}
