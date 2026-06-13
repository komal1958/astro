import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { ConsultationStatus } from '../../database/schemas/consultation.schema';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { ConsultationsService } from './consultations.service';

describe('ConsultationsService', () => {
  let service: ConsultationsService;

  const astrologerId = new Types.ObjectId().toString();
  const customerId = new Types.ObjectId().toString();
  const consultationId = new Types.ObjectId().toString();

  const mockConsultation = {
    _id: { toString: () => consultationId },
    customerId: { toString: () => customerId },
    astrologerId: { toString: () => astrologerId },
    scheduledAt: new Date('2026-06-15T10:00:00Z'),
    status: ConsultationStatus.SCHEDULED,
    notes: 'Initial reading',
    aiSummary: '',
    followUpMessage: '',
    remedies: ['chanting'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const consultationsRepository = {
    create: jest.fn(),
    findAllByAstrologer: jest.fn(),
    findByIdForAstrologer: jest.fn(),
    findByCustomerForAstrologer: jest.fn(),
    updateForAstrologer: jest.fn(),
  };

  const customersRepository = {
    findByIdForAstrologer: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsultationsService,
        { provide: ConsultationsRepository, useValue: consultationsRepository },
        { provide: CustomersRepository, useValue: customersRepository },
      ],
    }).compile();

    service = module.get<ConsultationsService>(ConsultationsService);
    jest.clearAllMocks();
  });

  it('creates a consultation when customer belongs to astrologer', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue({
      id: customerId,
    });
    consultationsRepository.create.mockResolvedValue(mockConsultation);

    const result = await service.create(astrologerId, {
      customerId,
      scheduledAt: new Date('2026-06-15T10:00:00Z'),
      notes: 'Initial reading',
    });

    expect(result.id).toBe(consultationId);
    expect(result.status).toBe(ConsultationStatus.SCHEDULED);
  });

  it('throws when customer does not belong to astrologer', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue(null);

    await expect(
      service.create(astrologerId, {
        customerId,
        scheduledAt: new Date('2026-06-15T10:00:00Z'),
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('completes a scheduled consultation', async () => {
    consultationsRepository.findByIdForAstrologer.mockResolvedValue(
      mockConsultation,
    );
    consultationsRepository.updateForAstrologer.mockResolvedValue({
      ...mockConsultation,
      status: ConsultationStatus.COMPLETED,
      completedAt: new Date(),
    });

    const result = await service.complete(astrologerId, consultationId, {
      notes: 'Done',
    });

    expect(result.status).toBe(ConsultationStatus.COMPLETED);
  });

  it('throws when completing a non-scheduled consultation', async () => {
    consultationsRepository.findByIdForAstrologer.mockResolvedValue({
      ...mockConsultation,
      status: ConsultationStatus.COMPLETED,
    });

    await expect(
      service.complete(astrologerId, consultationId, {}),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns customer consultation timeline', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue({
      id: customerId,
    });
    consultationsRepository.findByCustomerForAstrologer.mockResolvedValue([
      mockConsultation,
    ]);

    const result = await service.getCustomerTimeline(astrologerId, customerId);

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe(ConsultationStatus.SCHEDULED);
  });
});
