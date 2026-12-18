import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { eventService } from '../services/event.service.js';

export function createEventRouter(): Router {
  const router = Router();

  /**
   * GET /api/v1/events/stream
   * Persistent SSE connection for real-time live updates (reports, votes, approvals).
   * 0 network polling overhead when idle.
   */
  router.get('/stream', (_req: Request, res: Response) => {
    const clientId = randomUUID();
    eventService.subscribe(clientId, res);
  });

  /**
   * GET /api/v1/events/stats
   * Monitor active SSE subscribers.
   */
  router.get('/stats', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        activeSubscribers: eventService.getConnectedClientsCount(),
      },
    });
  });

  return router;
}
