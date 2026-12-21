import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SubmitAnswerDto {
  @ApiProperty({ description: 'Question ID' })
  @IsString()
  questionId!: string;

  @ApiProperty({ description: 'User answer' })
  @IsString()
  answer!: string;
}
