import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ConsultationDocument,
  ConsultationStatus,
} from '../../database/schemas/consultation.schema';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { CompleteConsultationDto } from './dto/complete-consultation.dto';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';
import {
  ConsultationResponse,
  ConsultationTimelineItem,
} from './interfaces/consultation-response.interface';

@Injectable()
export class ConsultationsService {
  constructor(
    private readonly consultationsRepository: ConsultationsRepository,
    private readonly customersRepository: CustomersRepository,
  ) {}

  async create(
    astrologerId: string,
    dto: CreateConsultationDto,
  ): Promise<ConsultationResponse> {
    await this.ensureCustomerBelongsToAstrologer(dto.customerId, astrologerId);

    const consultation = await this.consultationsRepository.create(
      astrologerId,
      {
        customerId: dto.customerId,
        scheduledAt: dto.scheduledAt,
        notes: dto.notes,
        remedies: dto.remedies,
      },
    );

    return this.toResponse(consultation);
  }

  async findAll(astrologerId: string): Promise<ConsultationResponse[]> {
    const consultations =
      await this.consultationsRepository.findAllByAstrologer(astrologerId);
    return consultations.map((consultation) => this.toResponse(consultation));
  }

  async findOne(
    astrologerId: string,
    consultationId: string,
  ): Promise<ConsultationResponse> {
    const consultation = await this.getConsultationOrThrow(
      consultationId,
      astrologerId,
    );
    return this.toResponse(consultation);
  }

  async update(
    astrologerId: string,
    consultationId: string,
    dto: UpdateConsultationDto,
  ): Promise<ConsultationResponse> {
    const consultation = await this.getConsultationOrThrow(
      consultationId,
      astrologerId,
    );

    if (dto.status === ConsultationStatus.COMPLETED) {
      throw new BadRequestException(
        'Use PATCH /consultations/:id/complete to mark as completed',
      );
    }

    if (
      dto.status === ConsultationStatus.CANCELLED &&
      consultation.status !== ConsultationStatus.SCHEDULED
    ) {
      throw new BadRequestException(
        'Only scheduled consultations can be cancelled',
      );
    }

    if (consultation.status === ConsultationStatus.COMPLETED) {
      throw new BadRequestException(
        'Completed consultations cannot be updated',
      );
    }

    const updated = await this.consultationsRepository.updateForAstrologer(
      consultationId,
      astrologerId,
      dto,
    );

    if (!updated) {
      throw new NotFoundException('Consultation not found');
    }

    return this.toResponse(updated);
  }

  async complete(
    astrologerId: string,
    consultationId: string,
    dto: CompleteConsultationDto,
  ): Promise<ConsultationResponse> {
    const consultation = await this.getConsultationOrThrow(
      consultationId,
      astrologerId,
    );

    if (consultation.status !== ConsultationStatus.SCHEDULED) {
      throw new BadRequestException(
        'Only scheduled consultations can be completed',
      );
    }

    const updated = await this.consultationsRepository.updateForAstrologer(
      consultationId,
      astrologerId,
      {
        status: ConsultationStatus.COMPLETED,
        completedAt: new Date(),
        notes: dto.notes ?? consultation.notes,
        remedies: dto.remedies ?? consultation.remedies,
      },
    );

    if (!updated) {
      throw new NotFoundException('Consultation not found');
    }

    return this.toResponse(updated);
  }

  async getCustomerTimeline(
    astrologerId: string,
    customerId: string,
  ): Promise<ConsultationTimelineItem[]> {
    await this.ensureCustomerBelongsToAstrologer(customerId, astrologerId);

    const consultations =
      await this.consultationsRepository.findByCustomerForAstrologer(
        customerId,
        astrologerId,
      );

    return consultations.map((consultation) =>
      this.toTimelineItem(consultation),
    );
  }

  private async ensureCustomerBelongsToAstrologer(
    customerId: string,
    astrologerId: string,
  ): Promise<void> {
    const customer = await this.customersRepository.findByIdForAstrologer(
      customerId,
      astrologerId,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
  }

  private async getConsultationOrThrow(
    consultationId: string,
    astrologerId: string,
  ): Promise<ConsultationDocument> {
    const consultation =
      await this.consultationsRepository.findByIdForAstrologer(
        consultationId,
        astrologerId,
      );

    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }

    return consultation;
  }

  private toResponse(consultation: ConsultationDocument): ConsultationResponse {
    return {
      id: consultation._id.toString(),
      customerId: consultation.customerId.toString(),
      astrologerId: consultation.astrologerId.toString(),
      scheduledAt: consultation.scheduledAt,
      status: consultation.status,
      notes: consultation.notes,
      aiSummary: consultation.aiSummary,
      followUpMessage: consultation.followUpMessage,
      remedies: consultation.remedies,
      completedAt: consultation.completedAt,
      createdAt: consultation.createdAt,
      updatedAt: consultation.updatedAt,
    };
  }

  private toTimelineItem(
    consultation: ConsultationDocument,
  ): ConsultationTimelineItem {
    return {
      id: consultation._id.toString(),
      scheduledAt: consultation.scheduledAt,
      status: consultation.status,
      notes: consultation.notes,
      aiSummary: consultation.aiSummary,
      followUpMessage: consultation.followUpMessage,
      remedies: consultation.remedies,
      completedAt: consultation.completedAt,
    };
  }
}
