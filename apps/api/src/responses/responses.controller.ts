import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ResponsesService } from './responses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SaveResponseDto } from './dto/save-response.dto';

@Controller('responses')
@UseGuards(JwtAuthGuard)
export class ResponsesController {
  constructor(private responsesService: ResponsesService) {}

  @Post()
  saveResponse(@CurrentUser('id') userId: string, @Body() dto: SaveResponseDto) {
    return this.responsesService.saveResponse(userId, dto);
  }
}
