import type { RequestHandler } from 'express';
import type { StatsService } from '../services/stats.service.js';

export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  getFinancialOverview: RequestHandler = async (_req, res, next): Promise<void> => {
    try {
      const data = await this.statsService.getFinancialOverview();
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };
}
