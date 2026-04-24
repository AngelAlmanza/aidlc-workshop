import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DraftIdeaDto {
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

  @ApiProperty({ description: 'Campaign ID (required for drafts)' })
  @IsNotEmpty()
  @IsString()
  campaignId: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}
