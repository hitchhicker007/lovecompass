import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { DecksService } from './decks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('decks')
@UseGuards(JwtAuthGuard)
export class DecksController {
  constructor(private decksService: DecksService) {}

  @Get()
  findAll(@Query('categoryId') categoryId?: string) {
    return this.decksService.findAll(categoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.decksService.findOne(id);
  }

  @Get(':id/cards')
  getCards(@Param('id') deckId: string) {
    return this.decksService.getDeckCards(deckId);
  }

  @Get(':id/progress')
  getProgress(@CurrentUser('id') userId: string, @Param('id') deckId: string) {
    return this.decksService.getUserProgress(userId, deckId);
  }

  @Post(':id/complete')
  completeDeck(@CurrentUser('id') userId: string, @Param('id') deckId: string) {
    return this.decksService.completeDeck(userId, deckId);
  }

  @Get(':id/reveal')
  getReveal(@CurrentUser('id') userId: string, @Param('id') deckId: string) {
    return this.decksService.getReveal(userId, deckId);
  }
}
