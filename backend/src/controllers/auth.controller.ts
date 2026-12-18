import type { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import type { AuthenticatedAdminRequest } from '../middlewares/auth.middleware.js';
import { BadRequestError } from '../types/errors.js';

export class AuthController {
  async requestOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      if (!email || typeof email !== 'string') {
        throw new BadRequestError('Admin email is required.');
      }

      const result = await authService.requestAdminOtp(email);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        throw new BadRequestError('Email and 6-digit verification code are required.');
      }

      const result = await authService.verifyAdminOtp(email, code);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async loginWithKey(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, adminKey } = req.body;
      if (!email || !adminKey) {
        throw new BadRequestError('Admin email and master security key are required.');
      }

      const result = await authService.loginWithAdminKey(email, adminKey);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async getMe(req: AuthenticatedAdminRequest, res: Response, next: NextFunction) {
    try {
      res.status(200).json({
        success: true,
        data: {
          user: req.admin,
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
