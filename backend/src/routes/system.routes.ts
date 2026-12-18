import { Router } from 'express';
import { SystemController } from '../controllers/system.controller.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';

export function createSystemRouter(controller: SystemController): Router {
  const router = Router();

  // Public endpoint for frontend banner & feature flags
  router.get('/config', (req, res) => controller.getConfig(req, res));

  // Admin endpoint to update banner & feature flags
  router.patch('/config', requireAdmin, (req, res) => controller.updateConfig(req, res));

  return router;
}
