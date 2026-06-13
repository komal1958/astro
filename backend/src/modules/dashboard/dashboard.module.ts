import { Module } from '@nestjs/common';
import { ConsultationsModule } from '../consultations/consultations.module';
import { CustomersModule } from '../customers/customers.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [CustomersModule, ConsultationsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
