import { Router } from 'express';
import { DirectoryController } from '../controllers/directory.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  DirectoryQuerySchema,
  DirectoryEntryIdParamSchema,
  SuggestEditSchema,
} from '../schemas/directory.schema.js';

export function createDirectoryRouter(controller: DirectoryController): Router {
  const router = Router();

  /**
   * GET /api/v1/directory
   * Returns officer directory entries.
   * Optional filters: ?upazilaId=<uuid>&departmentId=<uuid>
   */
  router.get(
    '/',
    validate(DirectoryQuerySchema, 'query'),
    controller.getEntries,
  );

  /**
   * POST /api/v1/directory/:id/suggest-edit
   * Submit a crowdsourced suggestion to update a directory entry
   * (e.g. new officer after a transfer).
   */
  router.post(
    '/:id/suggest-edit',
    validate(DirectoryEntryIdParamSchema, 'params'),
    validate(SuggestEditSchema, 'body'),
    controller.suggestEdit,
  );

  return router;
}
