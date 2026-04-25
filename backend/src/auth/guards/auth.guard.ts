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
import { SessionValidationService } from '../session-validation.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionValidation: SessionValidationService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    // Extract Bearer token from Authorization header
    const authHeader: string =
      request.headers?.authorization || request.headers?.Authorization || '';
    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException();
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException();
    }

    // Validate token via shared service
    const result = await this.sessionValidation.validateToken(token);

    // Check password change requirement
    if (result.requiresPasswordChange) {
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

    // Load full user for request attachment (controllers expect full User object)
    const user = await this.prisma.user.findFirst({
      where: { id: result.userId, deletedAt: null },
    });
    if (!user) {
      throw new UnauthorizedException();
    }

    request.user = user;
    request.sessionId = result.sessionId;

    return true;
  }
}
