import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class LeaderboardFilterDto {
  @ApiPropertyOptional({
    description: 'Sort dimension',
    enum: ['composite', 'feasibility', 'impact', 'innovation'],
    default: 'composite',
  })
  @IsOptional()
  @IsString()
  @IsIn(['composite', 'feasibility', 'impact', 'innovation'])
  sortBy?: string = 'composite';
}
