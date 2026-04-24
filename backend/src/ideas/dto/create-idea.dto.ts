import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIdeaDto {
  @ApiProperty({ description: 'Idea title', maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: 'Idea description (rich text)' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Expected impact of the idea' })
  @IsNotEmpty()
  @IsString()
  expectedImpact: string;

  @ApiPropertyOptional({ description: 'Implementation approach' })
  @IsOptional()
  @IsString()
  implementationApproach?: string;

  @ApiProperty({ description: 'Campaign ID to submit the idea to' })
  @IsNotEmpty()
  @IsString()
  campaignId: string;

  @ApiProperty({ description: 'Category ID for the idea' })
  @IsNotEmpty()
  @IsString()
  categoryId: string;
}
