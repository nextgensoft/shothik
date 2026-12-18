import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';
import {
  CreateReportSchema,
  ReportQuerySchema,
  ReportIdParamSchema,
  UpdateReportStatusSchema,
  VoteSchema,
} from '../schemas/report.schema.js';

export function createReportRouter(controller: ReportController): Router {
  const router = Router();

  /**
   * POST /api/v1/reports
   * Submit an anonymous civic complaint.
   */
  router.post(
    '/',
    validate(CreateReportSchema, 'body'),
    controller.createReport,
  );

  /**
   * GET /api/v1/reports
   * List reports with optional filters: upazilaId, departmentId,
   * complaintTypeId, status, districtId, divisionId.
   * Paginated via limit/offset.
   */
  router.get(
    '/',
    validate(ReportQuerySchema, 'query'),
    controller.listReports,
  );

  /**
   * GET /api/v1/reports/:id
   * Get a single report by ID.
   */
  router.get(
    '/:id',
    validate(ReportIdParamSchema, 'params'),
    controller.getReport,
  );

  /**
   * PATCH /api/v1/reports/:id/status
   * Update report review status (Admin only).
   */
  router.patch(
    '/:id/status',
    requireAdmin,
    validate(ReportIdParamSchema, 'params'),
    validate(UpdateReportStatusSchema, 'body'),
    controller.updateReportStatus,
  );

  /**
   * POST /api/v1/reports/:id/vote
   * Cast a vote (UPVOTE or DOWNVOTE) on a report.
   */
  router.post(
    '/:id/vote',
    validate(ReportIdParamSchema, 'params'),
    validate(VoteSchema, 'body'),
    controller.voteOnReport,
  );

  return router;
}
