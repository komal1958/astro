import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthUserResponse } from '../auth/interfaces/auth-response.interface';
import { ConsultationsService } from '../consultations/consultations.service';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
    private readonly consultationsService: ConsultationsService,
  ) {}

  @Post()
  create(
    @CurrentUser() user: AuthUserResponse,
    @Body() dto: CreateCustomerDto,
  ) {
    return this.customersService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUserResponse) {
    return this.customersService.findAll(user.id);
  }

  @Get(':id/timeline')
  getTimeline(@CurrentUser() user: AuthUserResponse, @Param('id') id: string) {
    return this.consultationsService.getCustomerTimeline(user.id, id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUserResponse, @Param('id') id: string) {
    return this.customersService.findOne(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUserResponse,
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customersService.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUserResponse, @Param('id') id: string) {
    return this.customersService.remove(user.id, id);
  }
}
