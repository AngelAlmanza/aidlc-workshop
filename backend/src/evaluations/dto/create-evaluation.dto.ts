import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ScoreValue } from '@prisma/client';

export class CreateEvaluationDto {
  @ApiProperty({ description: 'ID of the idea to evaluate' })
  @IsString()
  @IsNotEmpty()
  ideaId: string;

  @ApiProperty({ enum: ScoreValue, description: 'Feasibility score' })
  @IsEnum(ScoreValue)
  feasibility: ScoreValue;

  @ApiProperty({ enum: ScoreValue, description: 'Impact score' })
  @IsEnum(ScoreValue)
  impact: ScoreValue;

  @ApiProperty({ enum: ScoreValue, description: 'Innovation score' })
  @IsEnum(ScoreValue)
  innovation: ScoreValue;

  @ApiPropertyOptional({ description: 'Optional evaluation comment', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;
}
