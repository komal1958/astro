import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthUserResponse } from '../auth/interfaces/auth-response.interface';
import { ConsultationsService } from './consultations.service';
import { CompleteConsultationDto } from './dto/complete-consultation.dto';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';

@Controller('consultations')
@UseGuards(JwtAuthGuard)
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post()
  create(
    @CurrentUser() user: AuthUserResponse,
    @Body() dto: CreateConsultationDto,
  ) {
    return this.consultationsService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUserResponse) {
    return this.consultationsService.findAll(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUserResponse, @Param('id') id: string) {
    return this.consultationsService.findOne(user.id, id);
  }

  @Patch(':id/complete')
  complete(
    @CurrentUser() user: AuthUserResponse,
    @Param('id') id: string,
    @Body() dto: CompleteConsultationDto,
  ) {
    return this.consultationsService.complete(user.id, id, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUserResponse,
    @Param('id') id: string,
    @Body() dto: UpdateConsultationDto,
  ) {
    return this.consultationsService.update(user.id, id, dto);
  }
}
