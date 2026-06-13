import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiLog, AiLogSchema } from '../../database/schemas/ai-log.schema';
import { AiLogsRepository } from '../../database/repositories/ai-logs.repository';
import { ConsultationsModule } from '../consultations/consultations.module';
import { CustomersModule } from '../customers/customers.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AI_PROVIDER } from './constants/ai-provider.token';
import { GeminiAiProvider } from './providers/gemini-ai.provider';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AiLog.name, schema: AiLogSchema }]),
    ConsultationsModule,
    CustomersModule,
  ],
  controllers: [AiController],
  providers: [
    AiService,
    AiLogsRepository,
    GeminiAiProvider,
    {
      provide: AI_PROVIDER,
      useExisting: GeminiAiProvider,
    },
  ],
  exports: [AiService],
})
export class AiModule {}
