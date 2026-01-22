import { IsString, IsEnum } from 'class-validator';
import { Choice } from '@prisma/client';

export class SaveResponseDto {
  @IsString()
  deckId: string;

  @IsString()
  cardId: string;

  @IsEnum(Choice)
  choice: Choice;
}
