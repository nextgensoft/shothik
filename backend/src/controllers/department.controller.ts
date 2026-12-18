import type { RequestHandler } from 'express';
import type { DepartmentService } from '../services/department.service.js';
import type { DepartmentIdParamInput } from '../schemas/department.schema.js';

export class DepartmentController {
  constructor(private readonly svc: DepartmentService) {}

  getAll: RequestHandler = async (_req, res, next) => {
    try {
      const data = await this.svc.getAll();
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };

  getComplaintTypes: RequestHandler = async (req, res, next) => {
    try {
      const { id } = req.params as unknown as DepartmentIdParamInput;
      const data = await this.svc.getComplaintTypes(id);
      res.status(200).json({ success: true, data });
    } catch (err) { next(err); }
  };
}
