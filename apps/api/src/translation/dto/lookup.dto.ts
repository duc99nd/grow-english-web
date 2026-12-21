import { IsEnum, IsString } from 'class-validator';

export class LookupWordDto {
  @IsString()
  word!: string;

  @IsEnum(['en', 'vi'])
  language!: 'en' | 'vi';
}
