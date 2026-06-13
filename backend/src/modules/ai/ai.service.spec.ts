import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { ConsultationStatus } from '../../database/schemas/consultation.schema';
import { AiPromptType } from '../../database/schemas/ai-log.schema';
import { AiLogsRepository } from '../../database/repositories/ai-logs.repository';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { AI_PROVIDER } from './constants/ai-provider.token';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;

  const astrologerId = new Types.ObjectId().toString();
  const customerId = new Types.ObjectId().toString();
  const consultationId = new Types.ObjectId().toString();

  const mockConsultation = {
    _id: { toString: () => consultationId },
    customerId: { toString: () => customerId },
    status: ConsultationStatus.COMPLETED,
    notes: 'Career guidance session',
    remedies: ['mantra'],
    aiSummary: '',
  };

  const mockCustomer = {
    name: 'Rahul Sharma',
    dateOfBirth: new Date('1990-05-15'),
    birthTime: '10:30 AM',
    birthPlace: 'Delhi',
    gender: 'Male',
  };

  const aiProvider = {
    generateSummary: jest.fn().mockResolvedValue('AI summary text'),
    generateFollowUp: jest.fn().mockResolvedValue('AI follow-up text'),
  };

  const consultationsRepository = {
    findByIdForAstrologer: jest.fn(),
    updateForAstrologer: jest.fn(),
  };

  const customersRepository = {
    findByIdForAstrologer: jest.fn(),
  };

  const aiLogsRepository = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: ConsultationsRepository, useValue: consultationsRepository },
        { provide: CustomersRepository, useValue: customersRepository },
        { provide: AiLogsRepository, useValue: aiLogsRepository },
        { provide: AI_PROVIDER, useValue: aiProvider },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
    jest.clearAllMocks();

    consultationsRepository.findByIdForAstrologer.mockResolvedValue(
      mockConsultation,
    );
    customersRepository.findByIdForAstrologer.mockResolvedValue(mockCustomer);
    consultationsRepository.updateForAstrologer.mockResolvedValue(
      mockConsultation,
    );
    aiLogsRepository.create.mockResolvedValue({});
  });

  it('generates and saves a summary', async () => {
    const result = await service.generateSummary(astrologerId, consultationId);

    expect(result).toEqual({
      consultationId,
      type: AiPromptType.SUMMARY,
      content: 'AI summary text',
    });
    expect(consultationsRepository.updateForAstrologer).toHaveBeenCalledWith(
      consultationId,
      astrologerId,
      { aiSummary: 'AI summary text' },
    );
    expect(aiLogsRepository.create).toHaveBeenCalled();
  });

  it('generates and saves a follow-up message', async () => {
    const result = await service.generateFollowUp(astrologerId, consultationId);

    expect(result.type).toBe(AiPromptType.FOLLOW_UP);
    expect(result.content).toBe('AI follow-up text');
  });

  it('rejects AI generation for non-completed consultations', async () => {
    consultationsRepository.findByIdForAstrologer.mockResolvedValue({
      ...mockConsultation,
      status: ConsultationStatus.SCHEDULED,
    });

    await expect(
      service.generateSummary(astrologerId, consultationId),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws when provider fails', async () => {
    aiProvider.generateSummary.mockRejectedValue(new Error('API down'));

    await expect(
      service.generateSummary(astrologerId, consultationId),
    ).rejects.toThrow(BadGatewayException);
  });
});
