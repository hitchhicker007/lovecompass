import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DateIdeasService {
  constructor(private prisma: PrismaService) {}

  async findAll(tags?: string) {
    const tagArray = tags ? tags.split(',').map((t) => t.trim()) : [];

    const ideas = await this.prisma.dateIdea.findMany({
      where: {
        isActive: true,
      },
    });

    // Filter by tags if provided
    if (tagArray.length > 0) {
      return ideas.filter((idea) => {
        const ideaTags = idea.tags as string[];
        return tagArray.some((tag) => ideaTags.includes(tag));
      });
    }

    return ideas;
  }
}
