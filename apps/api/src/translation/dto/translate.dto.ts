import { IsEnum, IsString, MinLength } from 'class-validator';

export class TranslateDto {
  @IsString()
  @MinLength(1)
  text!: string;

  @IsEnum(['en', 'vi'])
  sourceLang!: 'en' | 'vi';

  @IsEnum(['en', 'vi'])
  targetLang!: 'en' | 'vi';
}
