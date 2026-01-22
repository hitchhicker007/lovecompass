import { IsString, Length } from 'class-validator';

export class JoinCoupleDto {
  @IsString()
  @Length(10, 10)
  code: string;
}
