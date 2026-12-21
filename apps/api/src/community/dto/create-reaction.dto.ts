import { ReactionType } from '@english-learning/database';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class CreateReactionDto {
  @IsEnum(ReactionType)
  @IsNotEmpty()
  type!: ReactionType;
}
