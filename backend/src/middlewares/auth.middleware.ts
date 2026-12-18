import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { UnauthorizedError } from '../types/errors.js';

export interface AuthenticatedAdminRequest extends Request {
  admin?: {
    id?: string;
    email: string;
    name?: string | null;
    role: string;
  };
}

export const requireAdmin = async (
  req: AuthenticatedAdminRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  const legacyAdminKey = (req.headers['x-admin-key'] || req.headers['X-Admin-Key']) as string | undefined;

  // 1. Check Bearer JWT Token
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    try {
      const adminProfile = await authService.validateToken(token);
      req.admin = adminProfile;
      next();
      return;
    } catch (err: any) {
      // Continue to check legacy key if token validation fails
    }
  }

  // 2. Check Legacy Admin Secret Key
  if (legacyAdminKey && legacyAdminKey === env.ADMIN_SECRET_KEY) {
    req.admin = {
      email: 'shahjahan.rasell@gmail.com',
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    };
    next();
    return;
  }

  next(new UnauthorizedError('Admin authentication required. Please log in.'));
};
