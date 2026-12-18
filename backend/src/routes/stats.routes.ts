import { Router } from 'express';
import { StatsController } from '../controllers/stats.controller.js';
import { StatsService } from '../services/stats.service.js';
import { StatsRepository } from '../repositories/stats.repository.js';
import { prisma } from '../config/prisma.js';

export function createStatsRouter(): Router {
  const router = Router();
  const repo = new StatsRepository(prisma);
  const service = new StatsService(repo);
  const controller = new StatsController(service);

  router.get('/financial-overview', controller.getFinancialOverview);

  return router;
}
