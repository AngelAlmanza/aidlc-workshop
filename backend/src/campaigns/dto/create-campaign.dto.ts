import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsOptional,
  IsArray,
  IsInt,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name', maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Campaign description' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Date when campaign becomes active (ISO 8601)',
    example: '2026-05-01T00:00:00Z',
  })
  @IsDateString()
  activeStartDate: string;

  @ApiProperty({
    description: 'Date when evaluation phase begins (ISO 8601)',
    example: '2026-05-15T00:00:00Z',
  })
  @IsDateString()
  evaluationStartDate: string;

  @ApiProperty({
    description: 'Date when campaign closes (ISO 8601)',
    example: '2026-05-30T00:00:00Z',
  })
  @IsDateString()
  closedDate: string;

  @ApiPropertyOptional({
    description: 'Category IDs to associate with this campaign',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds?: string[];

  @ApiPropertyOptional({
    description: 'Max ideas per employee for this campaign',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxIdeasPerEmployee?: number;
}
