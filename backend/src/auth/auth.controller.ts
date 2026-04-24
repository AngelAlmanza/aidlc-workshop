import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { SessionResponse } from './dto/session-response.dto';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { CurrentSessionId } from './decorators/current-session-id.decorator';
import { User } from '@prisma/client';

@ApiTags('Auth')
@Controller('auth')
@UseGuards(ThrottlerGuard)
@Throttle({ auth: { ttl: 60000, limit: 10 } })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful, returns session token' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or account locked' })
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
  ): Promise<SessionResponse> {
    return this.authService.validateCredentials(dto.email, dto.password, ip);
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('session-token')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Logout and invalidate current session' })
  @ApiResponse({ status: 204, description: 'Logged out successfully' })
  async logout(@CurrentSessionId() sessionId: string): Promise<void> {
    await this.authService.invalidateSession(sessionId);
  }

  @Post('change-password')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('session-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password (first login or regular)' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid current password or same password' })
  async changePassword(
    @CurrentUser() user: User,
    @CurrentSessionId() sessionId: string,
    @Body() dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    await this.authService.changePassword(
      user.id,
      dto.currentPassword,
      dto.newPassword,
      dto.logoutOtherSessions ?? false,
      sessionId,
      user.requiresPasswordChange,
    );
    return { message: 'Password changed successfully' };
  }
}
