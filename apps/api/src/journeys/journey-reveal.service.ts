import { Injectable } from '@nestjs/common';
import { Choice } from '@prisma/client';

export interface CardWithTags {
  id: string;
  title: string;
  scenario: string;
  tags?: any; // JSON field
}

export interface ResponseData {
  cardId: string;
  card: CardWithTags;
  userChoice: Choice;
  partnerChoice: Choice;
}

export interface CompassSnapshot {
  vibeLine: string;
  mainTheme: string[];
  strongestOn: Array<{
    cardId: string;
    title: string;
    youChoice: Choice;
    partnerChoice: Choice;
    score: number;
  }>;
  potentialFriction: Array<{
    cardId: string;
    title: string;
    youChoice: Choice;
    partnerChoice: Choice;
    score: number;
  }>;
  experiment: string;
  counts: {
    northStar: number;
    watchZone: number;
    compassPoint: number;
    lowStakes: number;
    total: number;
  };
}

export interface MatrixBucket {
  count: number;
  topCards: Array<{
    cardId: string;
    title: string;
    youChoice: Choice;
    partnerChoice: Choice;
  }>;
}

export interface HeatMatrix {
  sharedPriorities: MatrixBucket;
  flexibleAlignment: MatrixBucket;
  youFeelItFirst: MatrixBucket;
  partnerFeelItFirst: MatrixBucket;
  lowStakes: MatrixBucket;
}

export interface TopConversation {
  cardId: string;
  title: string;
  scenario: string;
  youChoice: Choice;
  partnerChoice: Choice;
  prompt: string;
}

interface CardAnalysis {
  cardId: string;
  title: string;
  scenario: string;
  youChoice: Choice;
  partnerChoice: Choice;
  youCare: number;
  partnerCare: number;
  gap: number;
  bucket: string;
  score: number;
  tags: string[];
}

const HIGH_PRIORITY_TAGS = [
  'money',
  'finance',
  'spending',
  'trust',
  'boundaries',
  'time',
  'family',
  'communication',
  'social',
  'privacy',
  'commitment',
];

@Injectable()
export class JourneyRevealService {
  /**
   * Map choice to numeric care level
   */
  private choiceToCareLevel(choice: Choice): number {
    switch (choice) {
      case Choice.DONT_CARE:
        return 0;
      case Choice.IMPORTANT_FLEXIBLE:
        return 1;
      case Choice.NON_NEGOTIABLE:
        return 2;
      default:
        return 0;
    }
  }

  /**
   * Extract tags from card
   */
  private extractTags(card: CardWithTags): string[] {
    if (!card.tags) return [];
    
    try {
      // Tags might be stored as JSON string or array
      if (typeof card.tags === 'string') {
        return JSON.parse(card.tags);
      }
      if (Array.isArray(card.tags)) {
        return card.tags;
      }
      return [];
    } catch {
      return [];
    }
  }

  /**
   * Calculate priority score for a card
   */
  private calculateScore(
    gap: number,
    youCare: number,
    partnerCare: number,
    tags: string[],
  ): number {
    // Gap weight
    const gapWeight = gap === 2 ? 3 : gap === 1 ? 1 : 0;

    // Max care weight
    const maxCare = Math.max(youCare, partnerCare);
    const maxCareWeight = maxCare === 2 ? 1 : 0;

    // Tag weight
    const hasHighPriorityTag = tags.some((tag) =>
      HIGH_PRIORITY_TAGS.includes(tag.toLowerCase()),
    );
    const tagWeight = hasHighPriorityTag ? 2 : 1;

    return gapWeight + maxCareWeight + tagWeight;
  }

  /**
   * Classify card into bucket
   */
  private classifyBucket(youCare: number, partnerCare: number, gap: number): string {
    // North Star: both care equally and at least 1
    if (youCare === partnerCare && youCare >= 1) {
      return 'NORTH_STAR';
    }

    // Low Stakes: both don't care
    if (youCare === partnerCare && youCare === 0) {
      return 'LOW_STAKES';
    }

    // Watch Zone: gap of 1
    if (gap === 1) {
      return 'WATCH_ZONE';
    }

    // Compass Point: gap of 2 or one is 2 and other is 0
    if (gap === 2 || (youCare === 2 && partnerCare === 0) || (youCare === 0 && partnerCare === 2)) {
      return 'COMPASS_POINT';
    }

    return 'OTHER';
  }

  /**
   * Analyze all cards
   */
  private analyzeCards(responses: ResponseData[]): CardAnalysis[] {
    return responses.map((response) => {
      const youCare = this.choiceToCareLevel(response.userChoice);
      const partnerCare = this.choiceToCareLevel(response.partnerChoice);
      const gap = Math.abs(youCare - partnerCare);
      const tags = this.extractTags(response.card);
      const bucket = this.classifyBucket(youCare, partnerCare, gap);
      const score = this.calculateScore(gap, youCare, partnerCare, tags);

      return {
        cardId: response.cardId,
        title: response.card.title,
        scenario: response.card.scenario,
        youChoice: response.userChoice,
        partnerChoice: response.partnerChoice,
        youCare,
        partnerCare,
        gap,
        bucket,
        score,
        tags,
      };
    });
  }

  /**
   * Generate experiment suggestion
   */
  private generateExperiment(mainTheme: string[], topFriction: CardAnalysis[]): string {
    const themeStr = mainTheme.join(' ').toLowerCase();

    // Money/Finance/Spending
    if (
      themeStr.includes('money') ||
      themeStr.includes('finance') ||
      themeStr.includes('spending')
    ) {
      return "Try agreeing on a 'no-questions' spending limit and a quick check-in for bigger purchases.";
    }

    // Boundaries/Privacy
    if (
      themeStr.includes('boundaries') ||
      themeStr.includes('privacy') ||
      themeStr.includes('phone')
    ) {
      return "Try a 'phones-down' window during meals and one reassurance text when busy.";
    }

    // Social
    if (themeStr.includes('social')) {
      return 'Try planning one social event and one quiet night each week so both styles get time.';
    }

    // Communication/Conflict
    if (
      themeStr.includes('communication') ||
      themeStr.includes('conflict')
    ) {
      return 'Try a 10-minute weekly check-in: what felt good, what felt off, what you need next week.';
    }

    // Default
    return "Pick one Compass Point and describe what 'ideal' looks like for each of you in 2 minutes each.";
  }

  /**
   * Calculate main theme from friction cards
   */
  private calculateMainTheme(analyses: CardAnalysis[]): string[] {
    // Get compass point and watch zone cards
    const frictionCards = analyses.filter(
      (a) => a.bucket === 'COMPASS_POINT' || a.bucket === 'WATCH_ZONE',
    );

    if (frictionCards.length === 0) return ['General'];

    // Count tags weighted by gap
    const tagCounts = new Map<string, number>();

    frictionCards.forEach((card) => {
      const weight = card.gap === 2 ? 2 : 1;
      card.tags.forEach((tag) => {
        const lowerTag = tag.toLowerCase();
        tagCounts.set(lowerTag, (tagCounts.get(lowerTag) || 0) + weight);
      });
    });

    if (tagCounts.size === 0) return ['General'];

    // Sort by count and take top 1-2
    const sortedTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([tag]) => tag.charAt(0).toUpperCase() + tag.slice(1));

    return sortedTags.length > 0 ? sortedTags : ['General'];
  }

  /**
   * Generate conversation prompt
   */
  private generatePrompt(card: CardAnalysis): string {
    if (card.gap === 2) {
      return `This feels different for each of you—talk about what makes it important (or not) and how to honor both perspectives.`;
    }
    if (card.gap === 1) {
      return `You're close but not quite aligned. Share what flexibility looks like for each of you.`;
    }
    return `Celebrate this shared priority and talk about how to make it a strength in your relationship.`;
  }

  /**
   * Compute compass snapshot
   */
  computeCompassSnapshot(responses: ResponseData[]): CompassSnapshot {
    const analyses = this.analyzeCards(responses);

    // Count buckets
    const northStarCards = analyses.filter((a) => a.bucket === 'NORTH_STAR');
    const watchZoneCards = analyses.filter((a) => a.bucket === 'WATCH_ZONE');
    const compassPointCards = analyses.filter((a) => a.bucket === 'COMPASS_POINT');
    const lowStakesCards = analyses.filter((a) => a.bucket === 'LOW_STAKES');

    const counts = {
      northStar: northStarCards.length,
      watchZone: watchZoneCards.length,
      compassPoint: compassPointCards.length,
      lowStakes: lowStakesCards.length,
      total: analyses.length,
    };

    // Generate vibeLine
    const vibeLine =
      counts.northStar >= 3
        ? `You found ${counts.northStar} shared priorities and ${counts.compassPoint} areas to explore together.`
        : counts.compassPoint >= 4
        ? `You have ${counts.compassPoint} different perspectives and ${counts.northStar} strong alignments—plenty to talk about.`
        : `You're balanced: ${counts.northStar} strong alignments and ${counts.watchZone + counts.compassPoint} areas where you differ.`;

    // Top North Stars (strongest on)
    const strongestOn = northStarCards
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((a) => ({
        cardId: a.cardId,
        title: a.title,
        youChoice: a.youChoice,
        partnerChoice: a.partnerChoice,
        score: a.score,
      }));

    // Top Compass Points or Watch Zone for potential friction
    let potentialFriction = compassPointCards
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    if (potentialFriction.length === 0) {
      potentialFriction = watchZoneCards.sort((a, b) => b.score - a.score).slice(0, 2);
    }

    const potentialFrictionData = potentialFriction.map((a) => ({
      cardId: a.cardId,
      title: a.title,
      youChoice: a.youChoice,
      partnerChoice: a.partnerChoice,
      score: a.score,
    }));

    // Calculate main theme
    const mainTheme = this.calculateMainTheme(analyses);

    // Generate experiment
    const experiment = this.generateExperiment(mainTheme, potentialFriction);

    return {
      vibeLine,
      mainTheme,
      strongestOn,
      potentialFriction: potentialFrictionData,
      experiment,
      counts,
    };
  }

  /**
   * Compute heat matrix
   */
  computeHeatMatrix(responses: ResponseData[]): HeatMatrix {
    const analyses = this.analyzeCards(responses);

    // Helper to create bucket
    const createBucket = (cards: CardAnalysis[]): MatrixBucket => ({
      count: cards.length,
      topCards: cards.slice(0, 3).map((a) => ({
        cardId: a.cardId,
        title: a.title,
        youChoice: a.youChoice,
        partnerChoice: a.partnerChoice,
      })),
    });

    // Shared Priorities: both care >= 1
    const sharedPriorities = analyses.filter(
      (a) => a.youCare >= 1 && a.partnerCare >= 1,
    );

    // Flexible Alignment: both care == 1 (subset of shared)
    const flexibleAlignment = analyses.filter(
      (a) => a.youCare === 1 && a.partnerCare === 1,
    );

    // You Feel It First: you care >= 1, partner doesn't
    const youFeelItFirst = analyses.filter(
      (a) => a.youCare >= 1 && a.partnerCare === 0,
    );

    // Partner Feel It First: partner cares >= 1, you don't
    const partnerFeelItFirst = analyses.filter(
      (a) => a.partnerCare >= 1 && a.youCare === 0,
    );

    // Low Stakes: both don't care
    const lowStakes = analyses.filter((a) => a.youCare === 0 && a.partnerCare === 0);

    return {
      sharedPriorities: createBucket(sharedPriorities),
      flexibleAlignment: createBucket(flexibleAlignment),
      youFeelItFirst: createBucket(youFeelItFirst),
      partnerFeelItFirst: createBucket(partnerFeelItFirst),
      lowStakes: createBucket(lowStakes),
    };
  }

  /**
   * Generate top conversations
   */
  computeTopConversations(responses: ResponseData[]): TopConversation[] {
    const analyses = this.analyzeCards(responses);

    // Get compass points and watch zone, sort by score
    const conversationCards = analyses
      .filter((a) => a.bucket === 'COMPASS_POINT' || a.bucket === 'WATCH_ZONE')
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return conversationCards.map((card) => ({
      cardId: card.cardId,
      title: card.title,
      scenario: card.scenario,
      youChoice: card.youChoice,
      partnerChoice: card.partnerChoice,
      prompt: this.generatePrompt(card),
    }));
  }

  /**
   * Get all cards in a specific matrix bucket
   */
  getMatrixBucketDetails(
    responses: ResponseData[],
    bucketType: string,
  ): Array<{
    cardId: string;
    title: string;
    scenario: string;
    youChoice: Choice;
    partnerChoice: Choice;
  }> {
    const analyses = this.analyzeCards(responses);

    let filtered: CardAnalysis[] = [];

    switch (bucketType) {
      case 'sharedPriorities':
        filtered = analyses.filter((a) => a.youCare >= 1 && a.partnerCare >= 1);
        break;
      case 'flexibleAlignment':
        filtered = analyses.filter((a) => a.youCare === 1 && a.partnerCare === 1);
        break;
      case 'youFeelItFirst':
        filtered = analyses.filter((a) => a.youCare >= 1 && a.partnerCare === 0);
        break;
      case 'partnerFeelItFirst':
        filtered = analyses.filter((a) => a.partnerCare >= 1 && a.youCare === 0);
        break;
      case 'lowStakes':
        filtered = analyses.filter((a) => a.youCare === 0 && a.partnerCare === 0);
        break;
    }

    return filtered.map((a) => ({
      cardId: a.cardId,
      title: a.title,
      scenario: a.scenario,
      youChoice: a.youChoice,
      partnerChoice: a.partnerChoice,
    }));
  }
}
