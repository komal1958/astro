import { Test, TestingModule } from '@nestjs/testing';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const customersRepository = {
    countByAstrologer: jest.fn().mockResolvedValue(5),
  };

  const consultationsRepository = {
    countTodayByAstrologer: jest.fn().mockResolvedValue(2),
    countCompletedByAstrologer: jest.fn().mockResolvedValue(10),
    countPendingFollowUpsByAstrologer: jest.fn().mockResolvedValue(3),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: CustomersRepository, useValue: customersRepository },
        { provide: ConsultationsRepository, useValue: consultationsRepository },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    jest.clearAllMocks();
  });

  it('returns dashboard stats for the astrologer', async () => {
    const result = await service.getStats('astrologer-id');

    expect(result).toEqual({
      totalCustomers: 5,
      todayConsultations: 2,
      completedConsultations: 10,
      pendingFollowUps: 3,
    });
    expect(consultationsRepository.countTodayByAstrologer).toHaveBeenCalledWith(
      'astrologer-id',
      expect.any(Date),
      expect.any(Date),
    );
  });
});
