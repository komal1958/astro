import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsultationStatus } from '../../database/schemas/consultation.schema';
import {
  AiPromptType,
  AiProviderType,
} from '../../database/schemas/ai-log.schema';
import { AiLogsRepository } from '../../database/repositories/ai-logs.repository';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { AI_PROVIDER } from './constants/ai-provider.token';
import type { AiProvider } from './interfaces/ai-provider.interface';
import { buildFollowUpPrompt, buildSummaryPrompt } from './prompts/ai-prompts';

export interface AiGenerationResult {
  consultationId: string;
  type: AiPromptType;
  content: string;
}

@Injectable()
export class AiService {
  constructor(
    private readonly consultationsRepository: ConsultationsRepository,
    private readonly customersRepository: CustomersRepository,
    private readonly aiLogsRepository: AiLogsRepository,
    @Inject(AI_PROVIDER) private readonly aiProvider: AiProvider,
  ) {}

  async generateSummary(
    astrologerId: string,
    consultationId: string,
  ): Promise<AiGenerationResult> {
    const { consultation, customer } = await this.getConsultationContext(
      astrologerId,
      consultationId,
    );

    const summaryInput = {
      consultationNotes: consultation.notes,
      customerName: customer.name,
      customerContext: {
        name: customer.name,
        dateOfBirth: customer.dateOfBirth,
        birthTime: customer.birthTime,
        birthPlace: customer.birthPlace,
        gender: customer.gender,
      },
      remedies: consultation.remedies,
    };

    const prompt = buildSummaryPrompt(summaryInput);

    try {
      const response = await this.aiProvider.generateSummary(summaryInput);

      await this.consultationsRepository.updateForAstrologer(
        consultationId,
        astrologerId,
        { aiSummary: response },
      );

      await this.aiLogsRepository.create({
        consultationId,
        provider: AiProviderType.GEMINI,
        promptType: AiPromptType.SUMMARY,
        prompt,
        response,
      });

      return {
        consultationId,
        type: AiPromptType.SUMMARY,
        content: response,
      };
    } catch (error) {
      throw new BadGatewayException(
        error instanceof Error ? error.message : 'AI summary generation failed',
      );
    }
  }

  async generateFollowUp(
    astrologerId: string,
    consultationId: string,
  ): Promise<AiGenerationResult> {
    const { consultation, customer } = await this.getConsultationContext(
      astrologerId,
      consultationId,
    );

    const followUpInput = {
      consultationNotes: consultation.notes,
      customerName: customer.name,
      aiSummary: consultation.aiSummary || undefined,
      remedies: consultation.remedies,
    };

    const prompt = buildFollowUpPrompt(followUpInput);

    try {
      const response = await this.aiProvider.generateFollowUp(followUpInput);

      await this.consultationsRepository.updateForAstrologer(
        consultationId,
        astrologerId,
        { followUpMessage: response },
      );

      await this.aiLogsRepository.create({
        consultationId,
        provider: AiProviderType.GEMINI,
        promptType: AiPromptType.FOLLOW_UP,
        prompt,
        response,
      });

      return {
        consultationId,
        type: AiPromptType.FOLLOW_UP,
        content: response,
      };
    } catch (error) {
      throw new BadGatewayException(
        error instanceof Error
          ? error.message
          : 'AI follow-up generation failed',
      );
    }
  }

  private async getConsultationContext(
    astrologerId: string,
    consultationId: string,
  ) {
    const consultation =
      await this.consultationsRepository.findByIdForAstrologer(
        consultationId,
        astrologerId,
      );

    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }

    if (consultation.status !== ConsultationStatus.COMPLETED) {
      throw new BadRequestException(
        'AI generation is only available for completed consultations',
      );
    }

    if (!consultation.notes?.trim()) {
      throw new BadRequestException(
        'Consultation must have notes before generating AI content',
      );
    }

    const customer = await this.customersRepository.findByIdForAstrologer(
      consultation.customerId.toString(),
      astrologerId,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return { consultation, customer };
  }
}
