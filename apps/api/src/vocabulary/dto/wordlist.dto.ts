import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateWordlistDto {
  @ApiProperty({ description: 'Name of the wordlist' })
  @IsString()
  @IsNotEmpty()
  name!: string;
}

export class AddWordToListDto {
  @ApiProperty({ description: 'Vocabulary entry ID to add' })
  @IsString()
  @IsNotEmpty()
  entryId!: string;
}
