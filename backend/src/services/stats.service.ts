import type { StatsRepository, FinancialOverviewData } from '../repositories/stats.repository.js';

export class StatsService {
  constructor(private readonly statsRepo: StatsRepository) {}

  async getFinancialOverview(): Promise<FinancialOverviewData> {
    return this.statsRepo.getFinancialOverview();
  }
}
