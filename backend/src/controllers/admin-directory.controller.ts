import type { Request, Response, NextFunction } from 'express';
import type { DirectoryService } from '../services/directory.service.js';
import { BadRequestError } from '../types/errors.js';

export class AdminDirectoryController {
  constructor(private readonly service: DirectoryService) {}

  getPaginatedEntries = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        search,
        divisionId,
        districtId,
        upazilaId,
        departmentId,
        isVerified,
        page,
        limit,
      } = req.query;

      const result = await this.service.getPaginatedAdmin({
        search: typeof search === 'string' ? search : undefined,
        divisionId: typeof divisionId === 'string' ? divisionId : undefined,
        districtId: typeof districtId === 'string' ? districtId : undefined,
        upazilaId: typeof upazilaId === 'string' ? upazilaId : undefined,
        departmentId: typeof departmentId === 'string' ? departmentId : undefined,
        isVerified:
          isVerified === 'true' ? true : isVerified === 'false' ? false : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 15,
      });

      res.status(200).json({
        success: true,
        data: {
          items: result.items,
          pagination: result.pagination,
        },
      });
    } catch (err) {
      next(err);
    }
  };

  createEntry = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        upazilaId,
        departmentId,
        officerName,
        officerTitle,
        phone,
        mobile,
        email,
        office,
        roomNo,
        address,
        isVerified,
      } = req.body;

      if (!upazilaId || !departmentId || !officerName || !officerTitle) {
        throw new BadRequestError('Upazila, Department, Officer Name, and Designation are required.');
      }

      const created = await this.service.createEntry({
        upazilaId: String(upazilaId),
        departmentId: String(departmentId),
        officerName: String(officerName).trim(),
        officerTitle: String(officerTitle).trim(),
        phone: phone ? String(phone).trim() : null,
        mobile: mobile ? String(mobile).trim() : null,
        email: email ? String(email).trim() : null,
        office: office ? String(office).trim() : null,
        roomNo: roomNo ? String(roomNo).trim() : null,
        address: address ? String(address).trim() : null,
        isVerified: isVerified !== undefined ? Boolean(isVerified) : true,
      });

      res.status(201).json({
        success: true,
        message: 'Officer record created successfully.',
        data: created,
      });
    } catch (err) {
      next(err);
    }
  };

  updateEntry = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const {
        upazilaId,
        departmentId,
        officerName,
        officerTitle,
        phone,
        mobile,
        email,
        office,
        roomNo,
        address,
        isVerified,
      } = req.body;

      const updated = await this.service.updateEntry(id, {
        upazilaId: upazilaId ? String(upazilaId) : undefined,
        departmentId: departmentId ? String(departmentId) : undefined,
        officerName: officerName !== undefined ? String(officerName).trim() : undefined,
        officerTitle: officerTitle !== undefined ? String(officerTitle).trim() : undefined,
        phone: phone !== undefined ? (phone ? String(phone).trim() : null) : undefined,
        mobile: mobile !== undefined ? (mobile ? String(mobile).trim() : null) : undefined,
        email: email !== undefined ? (email ? String(email).trim() : null) : undefined,
        office: office !== undefined ? (office ? String(office).trim() : null) : undefined,
        roomNo: roomNo !== undefined ? (roomNo ? String(roomNo).trim() : null) : undefined,
        address: address !== undefined ? (address ? String(address).trim() : null) : undefined,
        isVerified: isVerified !== undefined ? Boolean(isVerified) : undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Officer record updated successfully.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  deleteEntry = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await this.service.deleteEntry(id);

      res.status(200).json({
        success: true,
        message: 'Officer record removed successfully.',
      });
    } catch (err) {
      next(err);
    }
  };

  toggleVerification = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const { isVerified } = req.body;

      if (typeof isVerified !== 'boolean') {
        throw new BadRequestError('isVerified boolean flag is required.');
      }

      const updated = await this.service.toggleVerification(id, isVerified);

      res.status(200).json({
        success: true,
        message: isVerified
          ? 'Officer record verified successfully.'
          : 'Officer record marked unverified.',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };
}
