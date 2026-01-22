import { Module } from '@nestjs/common';
import { JourneysController } from './journeys.controller';
import { JourneysService } from './journeys.service';
import { JourneyRevealService } from './journey-reveal.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [JourneysController],
  providers: [JourneysService, JourneyRevealService],
})
export class JourneysModule {}
