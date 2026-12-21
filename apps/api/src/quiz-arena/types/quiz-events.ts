/**
 * Quiz Arena WebSocket event types
 */

// Room events
export interface CreateRoomPayload {
  name: string;
  settings?: {
    questionCount?: number;
    timePerQuestion?: number;
    category?: string;
    difficulty?: string;
    maxPlayers?: number;
  };
}

export interface JoinRoomPayload {
  code: string;
  nickname: string;
  avatar?: string;
}

export interface SubmitAnswerPayload {
  questionId: string;
  answer: number; // option index
  responseTime: number; // ms
}

// Server to client events
export interface RoomState {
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
  participants: ParticipantState[];
}

export interface ParticipantState {
  id: string;
  userId: string;
  nickname: string;
  avatar: string | null;
  score: number;
  streak: number;
  isHost: boolean;
  isReady: boolean;
}

export interface QuestionState {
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

export interface AnswerResultPayload {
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

export interface GameResultsPayload {
  rankings: LeaderboardEntry[];
  rewards: {
    xpEarned: number;
    seedsEarned: number;
    rank: number;
  };
}
