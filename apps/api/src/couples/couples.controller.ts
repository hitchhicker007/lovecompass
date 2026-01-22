import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { CouplesService } from './couples.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JoinCoupleDto } from './dto/join-couple.dto';

@Controller('couples')
@UseGuards(JwtAuthGuard)
export class CouplesController {
  constructor(private couplesService: CouplesService) {}

  @Post('create')
  createCouple(@CurrentUser('id') userId: string) {
    return this.couplesService.createCouple(userId);
  }

  @Post('invite')
  createInvite(@CurrentUser('id') userId: string) {
    return this.couplesService.createInvite(userId);
  }

  @Post('join')
  joinCouple(@CurrentUser('id') userId: string, @Body() dto: JoinCoupleDto) {
    return this.couplesService.joinCouple(userId, dto.code);
  }

  @Get('my-couple')
  getMyCouple(@CurrentUser('id') userId: string) {
    return this.couplesService.getUserCouple(userId);
  }
}
