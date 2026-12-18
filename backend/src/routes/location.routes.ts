import { Router } from 'express';
import { LocationController } from '../controllers/location.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { DivisionIdSchema, DistrictIdSchema } from '../schemas/location.schema.js';

export function createLocationRouter(controller: LocationController): Router {
  const router = Router();

  /**
   * GET /api/v1/locations/divisions
   * Returns all 8 Bangladesh divisions.
   */
  router.get('/divisions', controller.getDivisions);

  /**
   * GET /api/v1/locations/districts?divisionId=<uuid>
   * Returns all districts for a given division.
   */
  router.get(
    '/districts',
    validate(DivisionIdSchema, 'query'),
    controller.getDistricts,
  );

  /**
   * GET /api/v1/locations/upazilas?districtId=<uuid>
   * Returns all upazilas/thanas for a given district.
   */
  router.get(
    '/upazilas',
    validate(DistrictIdSchema, 'query'),
    controller.getUpazilas,
  );

  return router;
}
