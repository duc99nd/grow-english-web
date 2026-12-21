'use client';

import { create } from 'zustand';

// Types
export interface Participant {
  id: string;
  userId: string;
  nickname: string;
  avatar: string | null;
  score: number;
  streak: number;
  isHost: boolean;
  isReady: boolean;
}

export interface QuizRoom {
  id: string;
  code: string;
  name: string;
  hostId: string;
  status: 'WAITING' | 'STARTING' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
  maxPlayers: number;
  questionCount: number;
  timePerQuestion: number;
  category: string | null;
  difficulty: string | null;
  currentQuestion: number;
  participants: Participant[];
}

export interface Question {
  id: string;
  index: number;
  total: number;
  questionText: string;
  options: string[];
  questionType: string;
  imageUrl: string | null;
  audioUrl: string | null;
  timeLimit: number;
  startTime: number;
}

export interface AnswerResult {
  correct: boolean;
  correctAnswer: number;
  pointsEarned: number;
  newScore: number;
  streak: number;
}

export interface LeaderboardEntry {
  participantId: string;
  userId: string;
  nickname: string;
  avatar: string | null;
  score: number;
  correctAnswers: number;
  rank: number;
}

export interface GameResults {
  rankings: LeaderboardEntry[];
  rewards: {
    xpEarned: number;
    seedsEarned: number;
    rank: number;
  };
}

interface QuizArenaState {
  // Connection
  isConnected: boolean;
  error: string | null;

  // Room state
  room: QuizRoom | null;
  myParticipantId: string | null;

  // Game state
  currentQuestion: Question | null;
  answerResult: AnswerResult | null;
  leaderboard: LeaderboardEntry[];
  gameResults: GameResults | null;
  countdown: number | null;

  // UI state
  selectedAnswer: number | null;
  hasAnswered: boolean;
  timeRemaining: number;

  // Actions
  setConnected: (connected: boolean) => void;
  setError: (error: string | null) => void;
  setRoom: (room: QuizRoom | null) => void;
  setMyParticipantId: (id: string | null) => void;
  updateRoom: (room: Partial<QuizRoom>) => void;
  addParticipant: (participant: Participant) => void;
  removeParticipant: (userId: string) => void;
  updateParticipantReady: (userId: string, isReady: boolean) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setAnswerResult: (result: AnswerResult | null) => void;
  selectAnswer: (answer: number) => void;
  setHasAnswered: (answered: boolean) => void;
  setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
  setGameResults: (results: GameResults | null) => void;
  setCountdown: (countdown: number | null) => void;
  setTimeRemaining: (time: number) => void;
  reset: () => void;
}

const initialState = {
  isConnected: false,
  error: null,
  room: null,
  myParticipantId: null,
  currentQuestion: null,
  answerResult: null,
  leaderboard: [],
  gameResults: null,
  countdown: null,
  selectedAnswer: null,
  hasAnswered: false,
  timeRemaining: 0,
};

export const useQuizArenaStore = create<QuizArenaState>((set) => ({
  ...initialState,

  setConnected: (isConnected) => set({ isConnected }),
  setError: (error) => set({ error }),
  setRoom: (room) => set({ room }),
  setMyParticipantId: (myParticipantId) => set({ myParticipantId }),

  updateRoom: (updates) =>
    set((state) => ({
      room: state.room ? { ...state.room, ...updates } : null,
    })),

  addParticipant: (participant) =>
    set((state) => ({
      room: state.room
        ? {
            ...state.room,
            participants: [...state.room.participants, participant],
          }
        : null,
    })),

  removeParticipant: (userId) =>
    set((state) => ({
      room: state.room
        ? {
            ...state.room,
            participants: state.room.participants.filter((p) => p.userId !== userId),
          }
        : null,
    })),

  updateParticipantReady: (userId, isReady) =>
    set((state) => ({
      room: state.room
        ? {
            ...state.room,
            participants: state.room.participants.map((p) =>
              p.userId === userId ? { ...p, isReady } : p
            ),
          }
        : null,
    })),

  setCurrentQuestion: (currentQuestion) =>
    set({ currentQuestion, selectedAnswer: null, hasAnswered: false, answerResult: null }),
  setAnswerResult: (answerResult) => set({ answerResult }),
  selectAnswer: (selectedAnswer) => set({ selectedAnswer }),
  setHasAnswered: (hasAnswered) => set({ hasAnswered }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setGameResults: (gameResults) => set({ gameResults }),
  setCountdown: (countdown) => set({ countdown }),
  setTimeRemaining: (timeRemaining) => set({ timeRemaining }),

  reset: () => set(initialState),
}));
