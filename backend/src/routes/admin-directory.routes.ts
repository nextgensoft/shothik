import { Router } from 'express';
import { AdminDirectoryController } from '../controllers/admin-directory.controller.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';

export function createAdminDirectoryRouter(controller: AdminDirectoryController): Router {
  const router = Router();

  // All admin directory routes require authentication
  router.use(requireAdmin);

  /**
   * GET /api/v1/admin/directory
   * Paginated list with search, division, district, upazila, and department filters
   */
  router.get('/', controller.getPaginatedEntries);

  /**
   * POST /api/v1/admin/directory
   * Create or upsert an officer in the directory
   */
  router.post('/', controller.createEntry);

  /**
   * PUT /api/v1/admin/directory/:id
   * Update an officer's profile
   */
  router.put('/:id', controller.updateEntry);

  /**
   * DELETE /api/v1/admin/directory/:id
   * Delete an officer record
   */
  router.delete('/:id', controller.deleteEntry);

  /**
   * PATCH /api/v1/admin/directory/:id/verify
   * Toggle verification status
   */
  router.patch('/:id/verify', controller.toggleVerification);

  return router;
}
