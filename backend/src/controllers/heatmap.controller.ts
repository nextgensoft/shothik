import type { RequestHandler } from 'express';
import type { HeatmapService } from '../services/heatmap.service.js';
import { z } from 'zod';

const HeatmapQuerySchema = z.object({
  departmentId: z.string().uuid('departmentId must be a UUID').optional(),
});

export class HeatmapController {
  constructor(private readonly svc: HeatmapService) {}

  getHeatmap: RequestHandler = async (req, res, next) => {
    try {
      const parsed = HeatmapQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Invalid query parameters',
            details: parsed.error.errors.map((e) => ({
              field: e.path.join('.'),
              message: e.message,
            })),
          },
        });
        return;
      }
      const data = await this.svc.getHeatmap(parsed.data.departmentId);
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };
}
