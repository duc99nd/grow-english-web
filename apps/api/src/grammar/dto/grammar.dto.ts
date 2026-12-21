import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export enum LearningGoal {
  IELTS = 'IELTS',
  TOEIC = 'TOEIC',
  BUSINESS = 'BUSINESS',
  DAILY = 'DAILY',
  ACADEMIC = 'ACADEMIC',
}

export enum GrammarPracticeType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  FILL_BLANK = 'FILL_BLANK',
  ERROR_CORRECTION = 'ERROR_CORRECTION',
  WORD_REORDER = 'WORD_REORDER',
}

// ============================================
// Query DTOs
// ============================================

export class GetLessonsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(LearningGoal)
  goal?: LearningGoal;
}

// ============================================
// Practice DTOs
// ============================================

export class SubmitPracticeAnswerDto {
  @ApiProperty()
  @IsString()
  itemId!: string;

  @ApiProperty()
  @IsString()
  lessonId!: string;

  @ApiProperty()
  answer!: string | string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  timeSpent?: number;
}

// ============================================
// Profile DTOs
// ============================================

export class UpdateGrammarProfileDto {
  @ApiPropertyOptional({ enum: LearningGoal })
  @IsOptional()
  @IsEnum(LearningGoal)
  learningGoal?: LearningGoal;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetScore?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  languageVariant?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(60)
  dailyGoalMins?: number;
}

// ============================================
// Placement Test DTOs
// ============================================

export class StartPlacementTestDto {
  @ApiPropertyOptional({ enum: LearningGoal })
  @IsOptional()
  @IsEnum(LearningGoal)
  goal?: LearningGoal;
}

export class SubmitPlacementAnswerDto {
  @ApiProperty()
  @IsString()
  testId!: string;

  @ApiProperty()
  @IsString()
  questionId!: string;

  @ApiProperty()
  @IsString()
  answer!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  timeSpent?: number;
}

// ============================================
// Response Types
// ============================================

export interface GrammarTopicResponse {
  id: string;
  title: string;
  titleVi: string | null;
  slug: string;
  description: string | null;
  descriptionVi: string | null;
  level: string;
  icon: string | null;
  imageUrl: string | null;
  ieltsRelevance: number;
  toeicRelevance: number;
  businessRelevance: number;
  dailyRelevance: number;
  lessons: GrammarLessonSummary[];
  _count: { lessons: number };
}

export interface GrammarLessonSummary {
  id: string;
  title: string;
  titleVi: string | null;
  slug: string;
  order: number;
  duration: number | null;
  published: boolean;
  free: boolean;
}

export interface GrammarLessonDetail {
  id: string;
  title: string;
  titleVi: string | null;
  slug: string;
  summary: string | null;
  summaryVi: string | null;
  explanation: string;
  explanationVi: string | null;
  examples: unknown;
  exercises: unknown;
  tips: string | null;
  tipsVi: string | null;
  duration: number | null;
  free: boolean;
  topic: {
    id: string;
    slug: string;
    title: string;
    titleVi: string | null;
  };
}

export interface PracticeItemResponse {
  id: string;
  type: GrammarPracticeType;
  prompt: string;
  promptVi: string | null;
  choices: unknown;
  lessonId: string;
  lessonTitle: string;
  box?: number;
  dueStatus?: 'due' | 'new' | 'review';
}

export interface PracticeAnswerResponse {
  isCorrect: boolean;
  correctAnswer: unknown;
  explanationVi: string;
  srs?: {
    previousBox: number;
    newBox: number;
    nextDueAt: string;
  };
}

export interface UserGrammarProfileResponse {
  placementLevel: string | null;
  placementScore: number | null;
  learningGoal: string | null;
  targetScore: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  languageVariant: string;
  dailyGoalMins: number;
  streak: {
    current: number;
    longest: number;
  };
  badges: Array<{ type: string; earnedAt: string }>;
  stats: {
    totalLessons: number;
    completedLessons: number;
    totalPractice: number;
  };
}

export interface PlacementTestResultResponse {
  testId: string;
  score: number;
  level: string;
  levelDescription: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: Array<{
    lessonId: string;
    title: string;
    reason: string;
  }>;
  completedAt: string;
}
