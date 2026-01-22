export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
}

export interface Deck {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  category?: Category;
}

export interface Card {
  id: string;
  deckId: string;
  title: string;
  scenario: string;
  whyItMatters: string;
  tags: string[];
  order: number;
}

export enum Choice {
  NON_NEGOTIABLE = 'NON_NEGOTIABLE',
  IMPORTANT_FLEXIBLE = 'IMPORTANT_FLEXIBLE',
  DONT_CARE = 'DONT_CARE',
}

export interface Response {
  cardId: string;
  choice: Choice;
}

export interface DeckProgress {
  answeredCount: number;
  totalCards: number;
  isCompleted: boolean;
  responses: Response[];
}

export interface RevealData {
  northStars: Array<{
    card: Card;
    userChoice: Choice;
    partnerChoice: Choice;
    match: boolean;
  }>;
  terrain: Array<{
    card: Card;
    userChoice: Choice;
    partnerChoice: Choice;
    match: boolean;
  }>;
  compassPoints: string[];
  userResponses: Response[];
  partnerResponses: Response[];
}

export interface DateIdea {
  id: string;
  title: string;
  description: string;
  tags: string[];
  priceLevel: string;
  vibe: string;
}

export interface Couple {
  id: string;
  createdAt: string;
  members: Array<{
    id: string;
    role: string;
    user: User;
  }>;
}

export enum JourneyStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING_FOR_PARTNER = 'WAITING_FOR_PARTNER',
  READY_TO_REVEAL = 'READY_TO_REVEAL',
  REVEALED = 'REVEALED',
}

export interface JourneyProgress {
  userId?: string;
  userName?: string;
  completed: boolean;
  responseCount: number;
  completedAt?: string | null;
}

export interface Journey {
  id: string;
  status: JourneyStatus;
  createdAt: string;
  createdBy: User;
  cardCount: number;
  myProgress: JourneyProgress;
  partnerProgress: JourneyProgress | null;
  revealedAt?: string | null;
}

export interface JourneyCard extends Card {
  orderIndex: number;
  response: Choice | null;
}

export interface JourneyDetails {
  id: string;
  status: JourneyStatus;
  createdAt: string;
  cards: JourneyCard[];
  totalCards: number;
  answeredCards: number;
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

export interface JourneyRevealData {
  journeyId: string;
  revealedAt: string | null;
  currentUser: User;
  partner: User;
  summary: CompassSnapshot;
  matrix: HeatMatrix;
  topConversations: TopConversation[];
  fullComparison: Array<{
    card: Card;
    orderIndex: number;
    userChoice: Choice | null;
    partnerChoice: Choice | null;
    isNorthStar: boolean;
    isTerrain: boolean;
  }>;
}
