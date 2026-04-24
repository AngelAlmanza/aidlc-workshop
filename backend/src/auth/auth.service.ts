import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  SessionResponse,
  toUserProfile,
} from './dto/session-response.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly dummyHash: string;
  private readonly maxLoginAttempts: number;
  private readonly sessionExpiryHours: number;
  private readonly bcryptSaltRounds: number;
  private readonly defaultUserPassword: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.maxLoginAttempts = this.config.get<number>('MAX_LOGIN_ATTEMPTS', 5);
    this.sessionExpiryHours = this.config.get<number>('SESSION_EXPIRY_HOURS', 8);
    this.bcryptSaltRounds = this.config.get<number>('BCRYPT_SALT_ROUNDS', 10);
    this.defaultUserPassword = this.config.get<string>(
      'DEFAULT_USER_PASSWORD',
      'ChangeMe123!',
    );
    this.dummyHash = bcrypt.hashSync('dummy-password-for-timing', this.bcryptSaltRounds);
  }

  async validateCredentials(
    email: string,
    password: string,
    ipAddress?: string,
  ): Promise<SessionResponse> {
    const genericError = 'Invalid credentials or account locked';

    // Step 1: Check lockout
    const locked = await this.isAccountLocked(email);
    if (locked) {
      await this.trackLoginAttempt(email, false, ipAddress);
      throw new UnauthorizedException(genericError);
    }

    // Step 2: Find user
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });

    if (!user) {
      // Timing attack prevention: still run bcrypt compare
      await bcrypt.compare(password, this.dummyHash);
      await this.trackLoginAttempt(email, false, ipAddress);
      throw new UnauthorizedException(genericError);
    }

    // Step 3: Check active
    if (!user.active) {
      await bcrypt.compare(password, this.dummyHash);
      await this.trackLoginAttempt(email, false, ipAddress);
      throw new UnauthorizedException(genericError);
    }

    // Step 4: Verify password
    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      await this.trackLoginAttempt(email, false, ipAddress);

      // Check if this failure triggers lockout
      const nowLocked = await this.isAccountLocked(email);
      if (nowLocked) {
        this.logger.warn({
          event: 'AUTH_ACCOUNT_LOCKED',
          email,
          consecutiveFailures: this.maxLoginAttempts,
        });
      }

      throw new UnauthorizedException(genericError);
    }

    // Step 5: Record success
    await this.trackLoginAttempt(email, true, ipAddress);

    // Step 6: Create session
    const session = await this.createSession(user.id);

    this.logger.log({
      event: 'AUTH_LOGIN_SUCCESS',
      userId: user.id,
      email: user.email,
    });

    return {
      ...session,
      user: toUserProfile(user),
      requiresPasswordChange: user.requiresPasswordChange,
    };
  }

  async createSession(userId: string): Promise<{ token: string; expiresAt: string }> {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(
      Date.now() + this.sessionExpiryHours * 60 * 60 * 1000,
    );

    const session = await this.prisma.session.create({
      data: { userId, token, expiresAt },
    });

    return { token: session.token, expiresAt: session.expiresAt.toISOString() };
  }

  async invalidateSession(sessionId: string): Promise<void> {
    await this.prisma.session.delete({ where: { id: sessionId } }).catch(() => {
      // Session may already be deleted — ignore
    });
  }

  async invalidateAllUserSessions(userId: string): Promise<void> {
    const result = await this.prisma.session.deleteMany({ where: { userId } });
    this.logger.log({
      event: 'AUTH_SESSION_INVALIDATED',
      userId,
      reason: 'bulk',
      count: result.count,
    });
  }

  async invalidateAllUserSessionsExcept(
    userId: string,
    currentSessionId: string,
  ): Promise<void> {
    const result = await this.prisma.session.deleteMany({
      where: { userId, id: { not: currentSessionId } },
    });
    this.logger.log({
      event: 'AUTH_SESSION_INVALIDATED',
      userId,
      reason: 'password_change',
      kept: currentSessionId,
      count: result.count,
    });
  }

  async isAccountLocked(email: string): Promise<boolean> {
    const lastSuccess = await this.prisma.loginAttempt.findFirst({
      where: { email, success: true },
      orderBy: { createdAt: 'desc' },
    });

    const consecutiveFailures = await this.prisma.loginAttempt.count({
      where: {
        email,
        success: false,
        ...(lastSuccess ? { createdAt: { gt: lastSuccess.createdAt } } : {}),
      },
    });

    return consecutiveFailures >= this.maxLoginAttempts;
  }

  async trackLoginAttempt(
    email: string,
    success: boolean,
    ipAddress?: string,
  ): Promise<void> {
    await this.prisma.loginAttempt.create({
      data: { email, success, ipAddress },
    });

    if (!success) {
      this.logger.warn({
        event: 'AUTH_LOGIN_FAILURE',
        email,
        reason: 'invalid_credentials',
      });
    }
  }

  async changePassword(
    userId: string,
    currentPassword: string | undefined,
    newPassword: string,
    logoutOtherSessions: boolean,
    sessionId: string,
    requiresPasswordChange: boolean,
  ): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    // If not first login, verify current password
    if (!requiresPasswordChange) {
      if (!currentPassword) {
        throw new BadRequestException('Current password is required');
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        throw new BadRequestException('Current password is incorrect');
      }
    }

    // Validate new password is different
    const sameAsOld = await bcrypt.compare(newPassword, user.passwordHash);
    if (sameAsOld) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    // Hash and update
    const hashedPassword = await bcrypt.hash(newPassword, this.bcryptSaltRounds);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: hashedPassword,
        requiresPasswordChange: false,
      },
    });

    // Optionally invalidate other sessions
    if (logoutOtherSessions) {
      await this.invalidateAllUserSessionsExcept(userId, sessionId);
    }

    this.logger.log({
      event: 'AUTH_PASSWORD_CHANGED',
      userId,
      firstLogin: requiresPasswordChange,
    });
  }

  async hashDefaultPassword(): Promise<string> {
    return bcrypt.hash(this.defaultUserPassword, this.bcryptSaltRounds);
  }

  @Cron(process.env.SESSION_CLEANUP_CRON ?? '0 * * * *')
  async cleanupExpiredSessions(): Promise<void> {
    const result = await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    this.logger.log({
      event: 'AUTH_SESSION_CLEANUP',
      deletedCount: result.count,
    });
  }

  async resetLockout(email: string): Promise<void> {
    await this.prisma.loginAttempt.create({
      data: { email, success: true, ipAddress: 'admin-unlock' },
    });
  }
}
