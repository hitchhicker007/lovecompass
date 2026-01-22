import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SaveResponseDto } from './dto/save-response.dto';

@Injectable()
export class ResponsesService {
  constructor(private prisma: PrismaService) {}

  async saveResponse(userId: string, dto: SaveResponseDto) {
    return this.prisma.response.upsert({
      where: {
        userId_deckId_cardId: {
          userId,
          deckId: dto.deckId,
          cardId: dto.cardId,
        },
      },
      update: {
        choice: dto.choice,
      },
      create: {
        userId,
        deckId: dto.deckId,
        cardId: dto.cardId,
        choice: dto.choice,
      },
    });
  }
}
