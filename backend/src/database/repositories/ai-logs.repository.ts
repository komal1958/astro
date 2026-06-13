import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  AiLog,
  AiLogDocument,
  AiPromptType,
  AiProviderType,
} from '../schemas/ai-log.schema';

export interface CreateAiLogData {
  consultationId: string;
  provider: AiProviderType;
  promptType: AiPromptType;
  prompt: string;
  response: string;
}

@Injectable()
export class AiLogsRepository {
  constructor(
    @InjectModel(AiLog.name)
    private readonly aiLogModel: Model<AiLogDocument>,
  ) {}

  async create(data: CreateAiLogData): Promise<AiLogDocument> {
    const log = new this.aiLogModel(data);
    return log.save();
  }
}
