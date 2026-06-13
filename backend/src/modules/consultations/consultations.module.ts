import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Consultation,
  ConsultationSchema,
} from '../../database/schemas/consultation.schema';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersModule } from '../customers/customers.module';
import { ConsultationsController } from './consultations.controller';
import { ConsultationsService } from './consultations.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Consultation.name, schema: ConsultationSchema },
    ]),
    forwardRef(() => CustomersModule),
  ],
  controllers: [ConsultationsController],
  providers: [ConsultationsService, ConsultationsRepository],
  exports: [ConsultationsService, ConsultationsRepository],
})
export class ConsultationsModule {}
