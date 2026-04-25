import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface SessionValidationResult {
  userId: string;
  userRole: Role;
  sessionId: string;
  requiresPasswordChange: boolean;
}

@Injectable()
export class SessionValidationService {
  constructor(private readonly prisma: PrismaService) {}

  async validateToken(token: string): Promise<SessionValidationResult> {
    if (!token) {
      throw new UnauthorizedException();
    }

    const session = await this.prisma.session.findUnique({
      where: { token },
    });
    if (!session) {
      throw new UnauthorizedException();
    }

    if (session.expiresAt <= new Date()) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      throw new UnauthorizedException();
    }

    const user = await this.prisma.user.findFirst({
      where: { id: session.userId, deletedAt: null },
    });
    if (!user || !user.active) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      throw new UnauthorizedException();
    }

    return {
      userId: user.id,
      userRole: user.role,
      sessionId: session.id,
      requiresPasswordChange: user.requiresPasswordChange,
    };
  }
}
