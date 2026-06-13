import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Consultation,
  ConsultationDocument,
  ConsultationStatus,
} from '../schemas/consultation.schema';

export interface CreateConsultationData {
  customerId: string;
  scheduledAt: Date;
  notes?: string;
  remedies?: string[];
}

export interface UpdateConsultationData {
  scheduledAt?: Date;
  status?: ConsultationStatus;
  notes?: string;
  remedies?: string[];
  completedAt?: Date;
  aiSummary?: string;
  followUpMessage?: string;
}

@Injectable()
export class ConsultationsRepository {
  constructor(
    @InjectModel(Consultation.name)
    private readonly consultationModel: Model<ConsultationDocument>,
  ) {}

  async create(
    astrologerId: string,
    data: CreateConsultationData,
  ): Promise<ConsultationDocument> {
    const consultation = new this.consultationModel({
      ...data,
      astrologerId,
    });
    return consultation.save();
  }

  async countTodayByAstrologer(
    astrologerId: string,
    start: Date,
    end: Date,
  ): Promise<number> {
    return this.consultationModel
      .countDocuments({
        astrologerId,
        scheduledAt: { $gte: start, $lt: end },
      })
      .exec();
  }

  async countCompletedByAstrologer(astrologerId: string): Promise<number> {
    return this.consultationModel
      .countDocuments({
        astrologerId,
        status: ConsultationStatus.COMPLETED,
      })
      .exec();
  }

  async countPendingFollowUpsByAstrologer(
    astrologerId: string,
  ): Promise<number> {
    return this.consultationModel
      .countDocuments({
        astrologerId,
        status: ConsultationStatus.COMPLETED,
        $or: [{ followUpMessage: '' }, { followUpMessage: { $exists: false } }],
      })
      .exec();
  }

  async findAllByAstrologer(
    astrologerId: string,
  ): Promise<ConsultationDocument[]> {
    return this.consultationModel
      .find({ astrologerId })
      .sort({ scheduledAt: -1 })
      .exec();
  }

  async findByIdForAstrologer(
    id: string,
    astrologerId: string,
  ): Promise<ConsultationDocument | null> {
    return this.consultationModel.findOne({ _id: id, astrologerId }).exec();
  }

  async findByCustomerForAstrologer(
    customerId: string,
    astrologerId: string,
  ): Promise<ConsultationDocument[]> {
    return this.consultationModel
      .find({ customerId, astrologerId })
      .sort({ scheduledAt: -1 })
      .exec();
  }

  async updateForAstrologer(
    id: string,
    astrologerId: string,
    data: UpdateConsultationData,
  ): Promise<ConsultationDocument | null> {
    return this.consultationModel
      .findOneAndUpdate({ _id: id, astrologerId }, data, { new: true })
      .exec();
  }
}
