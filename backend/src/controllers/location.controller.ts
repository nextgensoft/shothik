import type { RequestHandler } from 'express';
import type { LocationService } from '../services/location.service.js';
import type { DivisionIdInput, DistrictIdInput } from '../schemas/location.schema.js';

export class LocationController {
  constructor(private readonly svc: LocationService) {}

  getDivisions: RequestHandler = async (_req, res, next) => {
    try {
      const data = await this.svc.getDivisions();
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };

  getDistricts: RequestHandler = async (req, res, next) => {
    try {
      const { divisionId } = req.query as unknown as DivisionIdInput;
      const data = await this.svc.getDistricts(divisionId);
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };

  getUpazilas: RequestHandler = async (req, res, next) => {
    try {
      const { districtId } = req.query as unknown as DistrictIdInput;
      const data = await this.svc.getUpazilas(districtId);
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };
}
