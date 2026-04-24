import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDraftDto {
  @ApiPropertyOptional({ description: 'Idea title', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ description: 'Idea description (rich text)' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Expected impact' })
  @IsOptional()
  @IsString()
  expectedImpact?: string;

  @ApiPropertyOptional({ description: 'Implementation approach' })
  @IsOptional()
  @IsString()
  implementationApproach?: string;

  @ApiPropertyOptional({ description: 'Campaign ID (change campaign)' })
  @IsOptional()
  @IsString()
  campaignId?: string;

  @ApiPropertyOptional({ description: 'Category ID (change category)' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}
