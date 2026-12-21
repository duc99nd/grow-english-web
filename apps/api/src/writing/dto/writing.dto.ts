import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum LanguageVariant {
  EN_US = 'en-US',
  EN_GB = 'en-GB',
}

export enum CheckMode {
  GENERAL = 'general',
  FORMAL = 'formal',
  CASUAL = 'casual',
}

// ============================================
// Request DTOs
// ============================================

export class CheckTextDto {
  @ApiProperty({ description: 'Text to check for grammar issues', maxLength: 10000 })
  @IsString()
  @MaxLength(10000, { message: 'Text must not exceed 10,000 characters' })
  text!: string;

  @ApiPropertyOptional({
    description: 'Language variant',
    enum: LanguageVariant,
    default: LanguageVariant.EN_US,
  })
  @IsOptional()
  @IsEnum(LanguageVariant)
  language?: LanguageVariant;

  @ApiPropertyOptional({
    description: 'Check mode',
    enum: CheckMode,
    default: CheckMode.GENERAL,
  })
  @IsOptional()
  @IsEnum(CheckMode)
  mode?: CheckMode;
}

export class RecordMistakeDto {
  @ApiProperty()
  @IsString()
  ruleId!: string;

  @ApiProperty()
  @IsString()
  category!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lessonId?: string;
}

// ============================================
// Response Types
// ============================================

export interface GrammarIssue {
  id: string;
  offset: number;
  length: number;
  text: string;
  category: string;
  ruleId: string;
  message: string;
  shortTitleVi: string;
  explanationVi: string;
  replacements: string[];
  lessonId?: string;
  severity: 'low' | 'medium' | 'high';
}

export interface CheckTextResponse {
  stats: {
    total: number;
    byCategory: {
      grammar: number;
      spelling: number;
      punctuation: number;
      style: number;
    };
  };
  issues: GrammarIssue[];
}

// ============================================
// LanguageTool Types
// ============================================

export interface LanguageToolMatch {
  message: string;
  shortMessage?: string;
  replacements: Array<{ value: string }>;
  offset: number;
  length: number;
  context: {
    text: string;
    offset: number;
    length: number;
  };
  sentence?: string;
  type: {
    typeName: string;
  };
  rule: {
    id: string;
    description: string;
    issueType?: string;
    category: {
      id: string;
      name: string;
    };
  };
  ignoreForIncompleteSentence?: boolean;
  contextForSureMatch?: number;
}

export interface LanguageToolResponse {
  software: {
    name: string;
    version: string;
    buildDate: string;
    apiVersion: number;
    status?: string;
  };
  warnings?: {
    incompleteResults: boolean;
  };
  language: {
    name: string;
    code: string;
    detectedLanguage?: {
      name: string;
      code: string;
    };
  };
  matches: LanguageToolMatch[];
}
