import { Module } from '@nestjs/common';
import { DateIdeasService } from './date-ideas.service';
import { DateIdeasController } from './date-ideas.controller';

@Module({
  controllers: [DateIdeasController],
  providers: [DateIdeasService],
})
export class DateIdeasModule {}
