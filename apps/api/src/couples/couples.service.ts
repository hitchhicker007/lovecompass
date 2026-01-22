import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { nanoid } from 'nanoid';

@Injectable()
export class CouplesService {
  constructor(private prisma: PrismaService) {}

  async createCouple(userId: string) {
    // Check if user is already in a couple
    const existingMembership = await this.prisma.coupleMember.findFirst({
      where: { userId },
    });

    if (existingMembership) {
      throw new ConflictException('User is already in a couple');
    }

    const couple = await this.prisma.couple.create({
      data: {
        members: {
          create: {
            userId,
            role: 'creator',
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return couple;
  }

  async createInvite(userId: string) {
    // Find user's couple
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

    if (membership.couple.members.length >= 2) {
      throw new ConflictException('Couple is already complete');
    }

    // Invalidate existing invites
    await this.prisma.invite.updateMany({
      where: {
        coupleId: membership.coupleId,
        usedAt: null,
      },
      data: {
        expiresAt: new Date(),
      },
    });

    // Create new invite (expires in 7 days)
    const code = nanoid(10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invite = await this.prisma.invite.create({
      data: {
        coupleId: membership.coupleId,
        code,
        expiresAt,
      },
    });

    return {
      code: invite.code,
      expiresAt: invite.expiresAt,
      link: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/join/${invite.code}`,
    };
  }

  async joinCouple(userId: string, code: string) {
    // Check if user is already in a couple
    const existingMembership = await this.prisma.coupleMember.findFirst({
      where: { userId },
    });

    if (existingMembership) {
      throw new ConflictException('User is already in a couple');
    }

    // Find valid invite
    const invite = await this.prisma.invite.findUnique({
      where: { code },
      include: {
        couple: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!invite) {
      throw new NotFoundException('Invalid invite code');
    }

    if (invite.usedAt) {
      throw new BadRequestException('Invite has already been used');
    }

    if (invite.expiresAt < new Date()) {
      throw new BadRequestException('Invite has expired');
    }

    if (invite.couple.members.length >= 2) {
      throw new ConflictException('Couple is already complete');
    }

    // Join couple
    await this.prisma.$transaction([
      this.prisma.coupleMember.create({
        data: {
          coupleId: invite.coupleId,
          userId,
          role: 'member',
        },
      }),
      this.prisma.invite.update({
        where: { id: invite.id },
        data: { usedAt: new Date() },
      }),
    ]);

    const couple = await this.prisma.couple.findUnique({
      where: { id: invite.coupleId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return couple;
  }

  async getUserCouple(userId: string) {
    const membership = await this.prisma.coupleMember.findFirst({
      where: { userId },
      include: {
        couple: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return membership?.couple || null;
  }
}
