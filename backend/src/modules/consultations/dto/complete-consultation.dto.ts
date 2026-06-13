import { IsArray, IsOptional, IsString } from 'class-validator';

export class CompleteConsultationDto {
  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  remedies?: string[];
}
