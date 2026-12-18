import { Router } from 'express';
import type { FeedbackController } from '../controllers/feedback.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';
import { CreateFeedbackSchema, UpdateFeedbackStatusSchema } from '../schemas/feedback.schema.js';

export function createFeedbackRouter(controller: FeedbackController): Router {
  const router = Router();

  /**
   * POST /api/v1/feedback
   * Submit anonymous citizen feedback (Pending moderation by default)
   */
  router.post(
    '/',
    validate(CreateFeedbackSchema, 'body'),
    controller.submitFeedback,
  );

  /**
   * GET /api/v1/feedback
   * Public list of approved community feedback and testimonials
   */
  router.get(
    '/',
    controller.listApprovedFeedback,
  );

  /**
   * GET /api/v1/feedback/all
   * Admin-only: list all feedbacks including pending & rejected
   */
  router.get(
    '/all',
    requireAdmin,
    controller.listAllFeedbackForAdmin,
  );

  /**
   * PATCH /api/v1/feedback/:id/status
   * Admin-only: Approve or Reject a feedback entry
   */
  router.patch(
    '/:id/status',
    requireAdmin,
    validate(UpdateFeedbackStatusSchema, 'body'),
    controller.updateStatus,
  );

  return router;
}
