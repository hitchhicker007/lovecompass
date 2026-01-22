import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DateIdeasService } from './date-ideas.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('date-ideas')
@UseGuards(JwtAuthGuard)
export class DateIdeasController {
  constructor(private dateIdeasService: DateIdeasService) {}

  @Get()
  findAll(@Query('tags') tags?: string) {
    return this.dateIdeasService.findAll(tags);
  }
}
