import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class TogglePublishDto {
  @ApiProperty({ description: 'Whether the set should be published' })
  @IsBoolean()
  published!: boolean;
}
