import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateConsultationDto {
  @IsMongoId()
  customerId: string;

  @Type(() => Date)
  @IsDate()
  scheduledAt: Date;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  remedies?: string[];
}
