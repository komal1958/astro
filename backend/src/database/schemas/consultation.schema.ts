import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum ConsultationStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export type ConsultationDocument = HydratedDocument<Consultation>;

@Schema({ timestamps: true })
export class Consultation {
  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true, index: true })
  customerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  astrologerId: Types.ObjectId;

  @Prop({ required: true })
  scheduledAt: Date;

  @Prop({
    required: true,
    enum: ConsultationStatus,
    default: ConsultationStatus.SCHEDULED,
  })
  status: ConsultationStatus;

  @Prop({ default: '' })
  notes: string;

  @Prop({ default: '' })
  aiSummary: string;

  @Prop({ default: '' })
  followUpMessage: string;

  @Prop({ type: [String], default: [] })
  remedies: string[];

  @Prop()
  completedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const ConsultationSchema = SchemaFactory.createForClass(Consultation);
