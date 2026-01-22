import { IsString } from 'class-validator';

export class JoinJourneyDto {
  @IsString()
  token: string;
}
