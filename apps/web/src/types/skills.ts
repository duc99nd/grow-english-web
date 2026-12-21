/**
 * Skills System - TypeScript Type Definitions
 *
 * Defines types for the 4 skill types (Listening, Speaking, Reading, Writing)
 * and their associated data structures.
 */

// ============================================================================
// Core Types
// ============================================================================

export type SkillType = 'listening' | 'speaking' | 'reading' | 'writing';

export type EnglishLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type ProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface Skill {
  id: SkillType;
  name: string;
  nameVi: string;
  description: string;
  icon: string;
  color: string;
}

// ============================================================================
// Lesson Types
// ============================================================================

export interface SkillLesson {
  id: string;
  skillType: SkillType;
  title: string;
  titleVi: string;
  description?: string;
  level: EnglishLevel;
  duration: number; // minutes
  order?: number;
  published?: boolean;
  thumbnail?: string;
  tags: string[];
  content: ListeningContent | SpeakingContent | ReadingContent | WritingContent;
}

// ============================================================================
// Listening Content
// ============================================================================

export interface ListeningContent {
  audioUrl: string;
  duration: number; // seconds
  transcript: {
    text: string;
    segments: TranscriptSegment[];
  };
  questions: ListeningQuestion[];
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface ListeningQuestion extends BaseQuestion {
  timestamp?: number; // When to show question during audio
}

// ============================================================================
// Speaking Content
// ============================================================================

export interface SpeakingContent {
  type: 'pronunciation' | 'conversation' | 'description';

  // For pronunciation practice
  targetPhrases?: TargetPhrase[];

  // For conversation simulation
  conversation?: ConversationTurn[];

  // For description tasks (describe image/situation)
  prompt?: string;
  promptVi?: string;
  imageUrl?: string;
  sampleAnswer?: string;

  // Scoring criteria weights
  criteria: {
    pronunciation: number; // 0-100
    fluency: number;
    grammar: number;
    vocabulary: number;
  };
}

export interface TargetPhrase {
  text: string;
  phonetic: string;
  audioUrl: string;
}

export interface ConversationTurn {
  speaker: 'ai' | 'user';
  text: string;
  audioUrl?: string;
}

// ============================================================================
// Reading Content
// ============================================================================

export interface ReadingContent {
  passage: ReadingPassage;
  vocabulary: VocabularyItem[];
  questions: ReadingQuestion[];
}

export interface ReadingPassage {
  title: string;
  text: string;
  wordCount: number;
  estimatedTime: number; // minutes
}

export interface VocabularyItem {
  word: string;
  definition: string;
  definitionVi: string;
  position: number; // Character position in text
}

export interface ReadingQuestion extends BaseQuestion {
  type: 'multiple_choice' | 'true_false' | 'matching' | 'summary';
}

// ============================================================================
// Writing Content
// ============================================================================

export interface WritingContent {
  type: 'essay' | 'email' | 'letter' | 'summary';

  prompt: WritingPrompt;

  // Sample answer for reference
  sampleAnswer?: {
    text: string;
    score: number;
    feedback: string;
  };

  // Scoring rubric weights
  rubric: {
    taskAchievement: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammaticalRange: number;
  };
}

export interface WritingPrompt {
  text: string;
  textVi: string;
  context?: string; // Background information
  requirements?: string[]; // e.g., ["150-200 words", "Include examples"]
}

// ============================================================================
// Question Types
// ============================================================================

export interface BaseQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'fill_blank' | 'matching' | 'summary';
  question: string;
  questionVi: string;
  choices?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  explanationVi?: string;
}

// ============================================================================
// User Progress
// ============================================================================

export interface UserSkillProgress {
  lessonId: string;
  skillType: SkillType;
  status: ProgressStatus;
  completedAt?: string; // ISO date string
  score?: number; // 0-100
  timeSpent: number; // seconds
  attempts: number;
  answers?: Record<string, string>; // questionId -> answer
  feedback?: Record<string, unknown>; // AI feedback (Phase 3)
  lastAccessedAt: string; // ISO date string
}

// ============================================================================
// Local Storage State
// ============================================================================

export interface SkillsProgressState {
  progress: Record<string, UserSkillProgress>; // lessonId -> progress
  drafts: Record<string, WritingDraft>; // lessonId -> draft
  recordings: Record<string, SpeakingRecording>; // lessonId -> recording metadata
}

export interface WritingDraft {
  lessonId: string;
  text: string;
  wordCount: number;
  savedAt: string; // ISO date string
}

export interface SpeakingRecording {
  lessonId: string;
  phraseIndex: number;
  attempts: number;
  selfScore?: number; // Phase 1: user rates themselves
  lastAttemptAt: string;
}

// ============================================================================
// UI State Types
// ============================================================================

export interface LessonFilters {
  level?: EnglishLevel;
  status?: ProgressStatus;
  tags?: string[];
}

export interface LessonSort {
  field: 'order' | 'title' | 'duration' | 'level';
  direction: 'asc' | 'desc';
}
