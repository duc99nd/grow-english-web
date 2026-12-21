import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateProgressDto {
  @ApiProperty({ description: 'Current video playback position in seconds' })
  @IsInt()
  @Min(0)
  watchedSeconds!: number;

  @ApiProperty({ description: 'Total video duration in seconds' })
  @IsInt()
  @Min(0)
  totalSeconds!: number;
}
