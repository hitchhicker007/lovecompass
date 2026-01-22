import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { JourneysService } from './journeys.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SaveResponseDto } from './dto/save-response.dto';
import { JoinJourneyDto } from './dto/join-journey.dto';

@Controller('journeys')
@UseGuards(JwtAuthGuard)
export class JourneysController {
  constructor(private readonly journeysService: JourneysService) {}

  /**
   * GET /journeys - Get all journeys for the user
   */
  @Get()
  async getUserJourneys(@CurrentUser('id') userId: string) {
    return this.journeysService.getUserJourneys(userId);
  }

  /**
   * POST /journeys - Create a new journey
   */
  @Post()
  async createJourney(@CurrentUser('id') userId: string) {
    return this.journeysService.createJourney(userId);
  }

  /**
   * GET /journeys/:id - Get journey details
   */
  @Get(':id')
  async getJourneyDetails(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.journeysService.getJourneyDetails(id, userId);
  }

  /**
   * POST /journeys/join - Join a journey via token
   */
  @Post('join')
  async joinJourney(@Body() dto: JoinJourneyDto, @CurrentUser('id') userId: string) {
    return this.journeysService.joinJourney(dto.token, userId);
  }

  /**
   * POST /journeys/:id/responses - Save response for a card
   */
  @Post(':id/responses')
  async saveResponse(
    @Param('id') id: string,
    @Body() dto: SaveResponseDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.journeysService.saveResponse(
      id,
      userId,
      dto.cardId,
      dto.choice,
    );
  }

  /**
   * POST /journeys/:id/complete - Mark journey as complete
   */
  @Post(':id/complete')
  async completeJourney(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.journeysService.completeJourney(id, userId);
  }

  /**
   * GET /journeys/:id/reveal - Get reveal results
   */
  @Get(':id/reveal')
  async getRevealResults(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.journeysService.getRevealResults(id, userId);
  }
}
