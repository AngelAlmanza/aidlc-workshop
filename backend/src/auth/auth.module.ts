import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { SessionValidationService } from './session-validation.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, RolesGuard, SessionValidationService],
  exports: [AuthService, AuthGuard, RolesGuard, SessionValidationService],
})
export class AuthModule {}
