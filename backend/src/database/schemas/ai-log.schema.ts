import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum AiProviderType {
  GEMINI = 'GEMINI',
}

export enum AiPromptType {
  SUMMARY = 'SUMMARY',
  FOLLOW_UP = 'FOLLOW_UP',
}

export type AiLogDocument = HydratedDocument<AiLog>;

@Schema({ timestamps: true })
export class AiLog {
  @Prop({
    type: Types.ObjectId,
    ref: 'Consultation',
    required: true,
    index: true,
  })
  consultationId: Types.ObjectId;

  @Prop({ required: true, enum: AiProviderType })
  provider: AiProviderType;

  @Prop({ required: true, enum: AiPromptType })
  promptType: AiPromptType;

  @Prop({ required: true })
  prompt: string;

  @Prop({ required: true })
  response: string;

  createdAt: Date;
  updatedAt: Date;
}

export const AiLogSchema = SchemaFactory.createForClass(AiLog);
