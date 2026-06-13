import { Injectable } from '@nestjs/common';
import { ConsultationsRepository } from '../../database/repositories/consultations.repository';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { DashboardStats } from './interfaces/dashboard-stats.interface';
import { getUtcDayRange } from './utils/date-range.util';

@Injectable()
export class DashboardService {
  constructor(
    private readonly customersRepository: CustomersRepository,
    private readonly consultationsRepository: ConsultationsRepository,
  ) {}

  async getStats(astrologerId: string): Promise<DashboardStats> {
    const { start, end } = getUtcDayRange();

    const [
      totalCustomers,
      todayConsultations,
      completedConsultations,
      pendingFollowUps,
    ] = await Promise.all([
      this.customersRepository.countByAstrologer(astrologerId),
      this.consultationsRepository.countTodayByAstrologer(
        astrologerId,
        start,
        end,
      ),
      this.consultationsRepository.countCompletedByAstrologer(astrologerId),
      this.consultationsRepository.countPendingFollowUpsByAstrologer(
        astrologerId,
      ),
    ]);

    return {
      totalCustomers,
      todayConsultations,
      completedConsultations,
      pendingFollowUps,
    };
  }
}
