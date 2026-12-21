import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, Min } from 'class-validator';

export class UpdateLearningProgressDto {
  @ApiProperty({ description: 'Current item index', minimum: 0 })
  @IsInt()
  @Min(0)
  itemIndex!: number;

  @ApiProperty({ description: 'Whether the answer was correct' })
  @IsBoolean()
  @IsNotEmpty()
  isCorrect!: boolean;
}
