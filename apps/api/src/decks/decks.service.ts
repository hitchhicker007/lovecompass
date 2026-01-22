import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Choice } from '@prisma/client';

@Injectable()
export class DecksService {
  constructor(private prisma: PrismaService) {}

  async findAll(categoryId?: string) {
    return this.prisma.deck.findMany({
      where: {
        isActive: true,
        ...(categoryId && { categoryId }),
      },
      include: {
        category: true,
      },
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.deck.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });
  }

  async getDeckCards(deckId: string) {
    const cards = await this.prisma.card.findMany({
      where: {
        deckId,
        isActive: true,
      },
      orderBy: { order: 'asc' },
    });

    return cards;
  }

  async completeDeck(userId: string, deckId: string) {
    // Check if already completed
    const existing = await this.prisma.deckCompletion.findUnique({
      where: {
        userId_deckId: {
          userId,
          deckId,
        },
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.deckCompletion.create({
      data: {
        userId,
        deckId,
      },
    });
  }

  async getReveal(userId: string, deckId: string) {
    // Get user's couple
    const membership = await this.prisma.coupleMember.findFirst({
      where: { userId },
      include: {
        couple: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!membership) {
      throw new NotFoundException('User is not in a couple');
    }

    if (membership.couple.members.length < 2) {
      throw new ForbiddenException('Couple is not complete');
    }

    const partnerId = membership.couple.members.find((m) => m.userId !== userId)?.userId;

    if (!partnerId) {
      throw new NotFoundException('Partner not found');
    }

    // Check both have completed the deck
    const [userCompletion, partnerCompletion] = await Promise.all([
      this.prisma.deckCompletion.findUnique({
        where: { userId_deckId: { userId, deckId } },
      }),
      this.prisma.deckCompletion.findUnique({
        where: { userId_deckId: { userId: partnerId, deckId } },
      }),
    ]);

    if (!userCompletion || !partnerCompletion) {
      throw new ForbiddenException('Both partners must complete the deck first');
    }

    // Get all responses
    const [userResponses, partnerResponses, cards] = await Promise.all([
      this.prisma.response.findMany({
        where: { userId, deckId },
        include: { card: true },
      }),
      this.prisma.response.findMany({
        where: { userId: partnerId, deckId },
        include: { card: true },
      }),
      this.prisma.card.findMany({
        where: { deckId },
      }),
    ]);

    // Analyze compatibility
    const northStars: any[] = [];
    const terrain: any[] = [];

    const userResponseMap = new Map(userResponses.map((r) => [r.cardId, r]));
    const partnerResponseMap = new Map(partnerResponses.map((r) => [r.cardId, r]));

    for (const card of cards) {
      const userResponse = userResponseMap.get(card.id);
      const partnerResponse = partnerResponseMap.get(card.id);

      if (!userResponse || !partnerResponse) continue;

      if (
        (userResponse.choice === Choice.NON_NEGOTIABLE &&
          partnerResponse.choice === Choice.NON_NEGOTIABLE) ||
        (userResponse.choice === Choice.IMPORTANT_FLEXIBLE &&
          partnerResponse.choice === Choice.IMPORTANT_FLEXIBLE)
      ) {
        northStars.push({
          card,
          userChoice: userResponse.choice,
          partnerChoice: partnerResponse.choice,
          match: true,
        });
      } else if (userResponse.choice !== partnerResponse.choice) {
        terrain.push({
          card,
          userChoice: userResponse.choice,
          partnerChoice: partnerResponse.choice,
          match: false,
        });
      }
    }

    // Generate Compass Points (conversation prompts)
    const compassPoints = this.generateCompassPoints(terrain);

    return {
      northStars,
      terrain,
      compassPoints,
      userResponses: userResponses.map((r) => ({
        cardId: r.cardId,
        choice: r.choice,
      })),
      partnerResponses: partnerResponses.map((r) => ({
        cardId: r.cardId,
        choice: r.choice,
      })),
    };
  }

  private generateCompassPoints(terrain: any[]): string[] {
    const prompts: string[] = [];
    const maxPrompts = 6;

    const templates = [
      (card: any, userChoice: string, partnerChoice: string) =>
        `"${card.title}" - One of you feels strongly about this (${userChoice.replace(/_/g, ' ').toLowerCase()}), while the other is more flexible (${partnerChoice.replace(/_/g, ' ').toLowerCase()}). Share your perspectives and find middle ground.`,
      (card: any) =>
        `Discuss "${card.title}" - ${card.whyItMatters} How can you honor both viewpoints?`,
      (card: any) =>
        `"${card.title}" shows different priorities. What needs or values are behind each perspective?`,
      (card: any) =>
        `For "${card.title}", explore why this matters differently to each of you. What compromise feels good for both?`,
    ];

    for (let i = 0; i < Math.min(terrain.length, maxPrompts); i++) {
      const item = terrain[i];
      const template = templates[i % templates.length];
      prompts.push(template(item.card, item.userChoice, item.partnerChoice));
    }

    return prompts;
  }

  async getUserProgress(userId: string, deckId: string) {
    const responses = await this.prisma.response.findMany({
      where: { userId, deckId },
    });

    const completion = await this.prisma.deckCompletion.findUnique({
      where: {
        userId_deckId: { userId, deckId },
      },
    });

    const totalCards = await this.prisma.card.count({
      where: { deckId, isActive: true },
    });

    return {
      answeredCount: responses.length,
      totalCards,
      isCompleted: !!completion,
      responses: responses.map((r) => ({
        cardId: r.cardId,
        choice: r.choice,
      })),
    };
  }
}
