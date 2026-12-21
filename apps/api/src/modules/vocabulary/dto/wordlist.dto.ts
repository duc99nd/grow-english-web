import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateWordlistDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;
}

export class UpdateWordlistDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;
}

export class AddWordlistItemDto {
  @IsString()
  @IsNotEmpty()
  entryId!: string;
}
