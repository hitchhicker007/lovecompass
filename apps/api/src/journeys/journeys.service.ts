import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JourneyStatus, Choice } from '@prisma/client';
import { randomBytes } from 'crypto';
import { JourneyRevealService } from './journey-reveal.service';

@Injectable()
export class JourneysService {
  constructor(
    private prisma: PrismaService,
    private revealService: JourneyRevealService,
  ) {}

  /**
   * Get all journeys where the user is a participant
   */
  async getUserJourneys(userId: string) {
    // Get all journeys where user is a participant
    const journeys = await this.prisma.journey.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        participants: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        cards: {
          include: { card: true },
          orderBy: { orderIndex: 'asc' },
        },
        responses: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Format journeys with completion info
    return journeys.map((journey) => {
      const participants = journey.participants;
      const responses = journey.responses;

      // Calculate completion for each participant
      const participantProgress = participants.map((p) => {
        const userResponses = responses.filter((r) => r.userId === p.userId);
        return {
          userId: p.userId,
          userName: p.user.name,
          completed: userResponses.length === 12,
          responseCount: userResponses.length,
          completedAt: p.completedAt,
        };
      });

      // Find current user's progress
      const myProgress = participantProgress.find((p) => p.userId === userId);
      
      // Find partner's progress
      const partnerProgress = participantProgress.find((p) => p.userId !== userId);

      return {
        id: journey.id,
        status: journey.status,
        createdAt: journey.createdAt,
        createdBy: journey.createdBy,
        cardCount: journey.cards.length,
        myProgress: myProgress || { completed: false, responseCount: 0 },
        partnerProgress: partnerProgress || null,
        revealedAt: journey.revealedAt,
      };
    });
  }

  /**
   * Create a new journey with 12 random cards
   */
  async createJourney(userId: string) {
    // Get all active cards
    const allCards = await this.prisma.card.findMany({
      where: { isActive: true },
    });

    if (allCards.length < 12) {
      throw new BadRequestException('Not enough cards available');
    }

    // Shuffle and select 12 random cards
    const shuffled = allCards.sort(() => 0.5 - Math.random());
    const selectedCards = shuffled.slice(0, 12);

    // Generate invite token
    const inviteToken = randomBytes(16).toString('hex');
    const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/join/${inviteToken}`;

    // Create journey
    const journey = await this.prisma.journey.create({
      data: {
        createdByUserId: userId,
        status: JourneyStatus.IN_PROGRESS,
        inviteToken,
        cards: {
          create: selectedCards.map((card, index) => ({
            cardId: card.id,
            orderIndex: index,
          })),
        },
        participants: {
          create: {
            userId,
          },
        },
      },
      include: {
        cards: {
          include: { card: true },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    return {
      journey,
      inviteToken,
      inviteLink,
    };
  }

  /**
   * Get journey details for a user
   */
  async getJourneyDetails(journeyId: string, userId: string) {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId },
      include: {
        cards: {
          include: { card: true },
          orderBy: { orderIndex: 'asc' },
        },
        participants: {
          include: { user: true },
        },
        responses: {
          where: { userId }, // Only get current user's responses
        },
      },
    });

    if (!journey) {
      throw new NotFoundException('Journey not found');
    }

    // Check if user is a participant
    const isParticipant = journey.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You do not have access to this journey');
    }

    // Format cards with user's responses
    const cardsWithResponses = journey.cards.map((jc) => {
      const response = journey.responses.find((r) => r.cardId === jc.cardId);
      return {
        ...jc.card,
        orderIndex: jc.orderIndex,
        response: response ? response.choice : null,
      };
    });

    return {
      id: journey.id,
      status: journey.status,
      createdAt: journey.createdAt,
      cards: cardsWithResponses,
      totalCards: journey.cards.length,
      answeredCards: journey.responses.length,
    };
  }

  /**
   * Join a journey via invite token
   */
  async joinJourney(token: string, userId: string) {
    const journey = await this.prisma.journey.findUnique({
      where: { inviteToken: token },
      include: {
        participants: true,
      },
    });

    if (!journey) {
      throw new NotFoundException('Invalid or expired invite link');
    }

    // Check if already a participant
    const isParticipant = journey.participants.some((p) => p.userId === userId);
    if (isParticipant) {
      return { message: 'You are already part of this journey', journeyId: journey.id };
    }

    // Check if journey already has 2 participants (max)
    if (journey.participants.length >= 2) {
      throw new BadRequestException('This journey already has 2 participants');
    }

    // Add user as participant (with idempotent error handling)
    try {
      await this.prisma.journeyParticipant.create({
        data: {
          journeyId: journey.id,
          userId,
        },
      });
    } catch (error: any) {
      // If unique constraint error, user is already a participant (race condition)
      // Just return success instead of throwing
      if (error.code === 'P2002') {
        return { message: 'You are already part of this journey', journeyId: journey.id };
      }
      throw error;
    }

    return { message: 'Successfully joined journey', journeyId: journey.id };
  }

  /**
   * Save a response for a card in a journey
   */
  async saveResponse(journeyId: string, userId: string, cardId: string, choice: Choice) {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId },
      include: {
        cards: true,
        participants: true,
      },
    });

    if (!journey) {
      throw new NotFoundException('Journey not found');
    }

    // Check if user is a participant
    const isParticipant = journey.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You do not have access to this journey');
    }

    // Check if card is part of this journey
    const isCardInJourney = journey.cards.some((jc) => jc.cardId === cardId);
    if (!isCardInJourney) {
      throw new BadRequestException('This card is not part of the journey');
    }

    // Save or update response
    const response = await this.prisma.response.upsert({
      where: {
        userId_journeyId_cardId: {
          userId,
          journeyId,
          cardId,
        },
      },
      create: {
        userId,
        journeyId,
        cardId,
        choice,
      },
      update: {
        choice,
      },
    });

    return response;
  }

  /**
   * Mark journey as complete for the user
   */
  async completeJourney(journeyId: string, userId: string) {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId },
      include: {
        cards: true,
        participants: true,
        responses: true,
      },
    });

    if (!journey) {
      throw new NotFoundException('Journey not found');
    }

    // Check if user is a participant
    const isParticipant = journey.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You do not have access to this journey');
    }

    // Check if user has answered all 12 cards
    const userResponses = journey.responses.filter((r) => r.userId === userId);
    if (userResponses.length < 12) {
      throw new BadRequestException(
        `You must answer all 12 cards before completing. You have answered ${userResponses.length}/12.`,
      );
    }

    // Mark participant as complete
    await this.prisma.journeyParticipant.updateMany({
      where: {
        journeyId,
        userId,
      },
      data: {
        completedAt: new Date(),
      },
    });

    // Check if both participants have completed
    const allParticipants = await this.prisma.journeyParticipant.findMany({
      where: { journeyId },
    });

    const allCompleted = allParticipants.every((p) => p.completedAt !== null);

    if (allCompleted && allParticipants.length >= 2) {
      // Both completed - mark as ready to reveal
      await this.prisma.journey.update({
        where: { id: journeyId },
        data: { status: JourneyStatus.READY_TO_REVEAL },
      });

      return { status: JourneyStatus.READY_TO_REVEAL, message: 'Both partners completed! Ready to reveal.' };
    } else {
      // Only one completed - waiting for partner
      await this.prisma.journey.update({
        where: { id: journeyId },
        data: { status: JourneyStatus.WAITING_FOR_PARTNER },
      });

      return { status: JourneyStatus.WAITING_FOR_PARTNER, message: 'Waiting for your partner to complete.' };
    }
  }

  /**
   * Get reveal results (only if both participants completed)
   */
  async getRevealResults(journeyId: string, userId: string) {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId },
      include: {
        cards: {
          include: { card: true },
          orderBy: { orderIndex: 'asc' },
        },
        participants: {
          include: { user: true },
        },
        responses: {
          include: {
            card: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!journey) {
      throw new NotFoundException('Journey not found');
    }

    // Check if user is a participant
    const isParticipant = journey.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You do not have access to this journey');
    }

    // Check if both participants have completed
    const allCompleted = journey.participants.every((p) => p.completedAt !== null);
    if (!allCompleted || journey.participants.length < 2) {
      throw new ForbiddenException('Both partners must complete the journey before revealing results');
    }

    // Mark as revealed if not already
    if (journey.status !== JourneyStatus.REVEALED) {
      await this.prisma.journey.update({
        where: { id: journeyId },
        data: {
          status: JourneyStatus.REVEALED,
          revealedAt: new Date(),
        },
      });
    }

    // Get participants
    const participants = journey.participants;
    const currentUserParticipant = participants.find((p) => p.userId === userId);
    const partnerParticipant = participants.find((p) => p.userId !== userId);
    
    const currentUser = currentUserParticipant?.user;
    const partner = partnerParticipant?.user;

    // Get responses
    const userResponses = journey.responses.filter((r) => r.userId === userId);
    const partnerResponses = journey.responses.filter((r) => r.userId === partner?.id);

    // Prepare response data for reveal service
    const responseData = journey.cards.map((jc) => {
      const userResponse = userResponses.find((r) => r.cardId === jc.cardId);
      const partnerResponse = partnerResponses.find((r) => r.cardId === jc.cardId);

      return {
        cardId: jc.cardId,
        card: jc.card,
        userChoice: userResponse?.choice || Choice.DONT_CARE,
        partnerChoice: partnerResponse?.choice || Choice.DONT_CARE,
      };
    });

    // Use new reveal service to compute insights
    const summary = this.revealService.computeCompassSnapshot(responseData);
    const matrix = this.revealService.computeHeatMatrix(responseData);
    const topConversations = this.revealService.computeTopConversations(responseData);

    // Format all responses for comparison (keep for legacy/details)
    const comparisonData = journey.cards.map((jc) => {
      const userResponse = userResponses.find((r) => r.cardId === jc.cardId);
      const partnerResponse = partnerResponses.find((r) => r.cardId === jc.cardId);

      return {
        card: jc.card,
        orderIndex: jc.orderIndex,
        userChoice: userResponse?.choice || null,
        partnerChoice: partnerResponse?.choice || null,
        isNorthStar:
          userResponse?.choice === Choice.NON_NEGOTIABLE &&
          partnerResponse?.choice === Choice.NON_NEGOTIABLE,
        isTerrain: userResponse?.choice !== partnerResponse?.choice,
      };
    });

    return {
      journeyId: journey.id,
      revealedAt: journey.revealedAt,
      currentUser: currentUser || null,
      partner: partner || null,
      summary,
      matrix,
      topConversations,
      fullComparison: comparisonData,
    };
  }
}
