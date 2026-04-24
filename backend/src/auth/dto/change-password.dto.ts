import { IsBoolean, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiPropertyOptional({ description: 'Required for regular password change, skip for first login' })
  @IsString()
  @IsOptional()
  currentPassword?: string;

  @ApiProperty({ example: 'MyNewSecurePass1', minLength: 8 })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  newPassword: string;

  @ApiPropertyOptional({ description: 'Invalidate all other sessions', default: false })
  @IsBoolean()
  @IsOptional()
  logoutOtherSessions?: boolean;
}
