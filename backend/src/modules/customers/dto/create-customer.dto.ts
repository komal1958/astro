import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(5)
  phone: string;

  @IsString()
  @MinLength(1)
  gender: string;

  @Type(() => Date)
  @IsDate()
  dateOfBirth: Date;

  @IsString()
  @MinLength(1)
  birthTime: string;

  @IsString()
  @MinLength(2)
  birthPlace: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
