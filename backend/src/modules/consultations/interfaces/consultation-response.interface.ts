import { ConsultationStatus } from '../../../database/schemas/consultation.schema';

export interface ConsultationResponse {
  id: string;
  customerId: string;
  astrologerId: string;
  scheduledAt: Date;
  status: ConsultationStatus;
  notes: string;
  aiSummary: string;
  followUpMessage: string;
  remedies: string[];
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ConsultationTimelineItem {
  id: string;
  scheduledAt: Date;
  status: ConsultationStatus;
  notes: string;
  aiSummary: string;
  followUpMessage: string;
  remedies: string[];
  completedAt?: Date;
}
