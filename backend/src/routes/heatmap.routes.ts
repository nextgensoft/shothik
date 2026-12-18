import { Router } from 'express';
import { HeatmapController } from '../controllers/heatmap.controller.js';

export function createHeatmapRouter(controller: HeatmapController): Router {
  const router = Router();

  /**
   * GET /api/v1/heatmap
   * Returns aggregated report counts per upazila with lat/lng centroids.
   * Optional query: ?departmentId=<uuid>
   * Consumed by Leaflet heatmap layer on the frontend.
   */
  router.get('/', controller.getHeatmap);

  return router;
}
