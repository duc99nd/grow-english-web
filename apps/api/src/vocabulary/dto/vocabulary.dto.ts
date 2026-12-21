import { EnglishLevel } from '@english-learning/database';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateVocabularySetDto {
  @ApiProperty({ description: 'Title of the vocabulary set' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'URL-friendly slug' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiPropertyOptional({ description: 'Description of the set' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: EnglishLevel, description: 'Difficulty level' })
  @IsEnum(EnglishLevel)
  level!: EnglishLevel;

  @ApiPropertyOptional({ description: 'Category of the set' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Image URL for the set' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Whether the set is published', default: false })
  @IsBoolean()
  @IsOptional()
  published?: boolean;
}

export class UpdateVocabularySetDto {
  @ApiPropertyOptional({ description: 'Title of the vocabulary set' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ description: 'Description of the set' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: EnglishLevel, description: 'Difficulty level' })
  @IsEnum(EnglishLevel)
  @IsOptional()
  level?: EnglishLevel;

  @ApiPropertyOptional({ description: 'Category of the set' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Image URL for the set' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Whether the set is published' })
  @IsBoolean()
  @IsOptional()
  published?: boolean;
}

export class RecordProgressDto {
  @ApiProperty({ description: 'Vocabulary entry ID' })
  @IsString()
  @IsNotEmpty()
  entryId!: string;

  @ApiProperty({ description: 'Whether the answer was correct' })
  @IsBoolean()
  isCorrect!: boolean;
}
