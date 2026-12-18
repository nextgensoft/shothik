import { Router } from 'express';
import { DepartmentController } from '../controllers/department.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { DepartmentIdParamSchema } from '../schemas/department.schema.js';

export function createDepartmentRouter(controller: DepartmentController): Router {
  const router = Router();

  /**
   * GET /api/v1/departments
   * Returns all departments (for the department dropdown).
   */
  router.get('/', controller.getAll);

  /**
   * GET /api/v1/departments/:id/complaint-types
   * Returns complaint types specific to this dept + all universal types.
   * Powers the dynamic 4th dropdown in the report form.
   */
  router.get(
    '/:id/complaint-types',
    validate(DepartmentIdParamSchema, 'params'),
    controller.getComplaintTypes,
  );

  return router;
}
