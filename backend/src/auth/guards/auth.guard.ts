import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check @Public() decorator
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    // Extract Bearer token from Authorization header
    const authHeader: string = request.headers?.authorization || request.headers?.Authorization || '';
    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException();
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException();
    }

    // Look up session
    const session = await this.prisma.session.findUnique({
      where: { token },
    });
    if (!session) {
      throw new UnauthorizedException();
    }

    // Check expiry
    if (session.expiresAt <= new Date()) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      throw new UnauthorizedException();
    }

    // Load user
    const user = await this.prisma.user.findFirst({
      where: { id: session.userId, deletedAt: null },
    });
    if (!user) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      throw new UnauthorizedException();
    }

    // Check active
    if (!user.active) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      throw new UnauthorizedException();
    }

    // Check password change requirement
    if (user.requiresPasswordChange) {
      const path: string = request.url || request.path || '';
      const isPasswordChangeRoute = path.includes('/auth/change-password');
      const isLogoutRoute = path.includes('/auth/logout');

      if (!isPasswordChangeRoute && !isLogoutRoute) {
        throw new ForbiddenException({
          message: 'Password change required',
          passwordChangeRequired: true,
        });
      }
    }

    // Attach to request
    request.user = user;
    request.sessionId = session.id;

    return true;
  }
}
