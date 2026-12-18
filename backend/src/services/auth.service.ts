import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';
import { emailService } from './email.service.js';
import { UnauthorizedError, BadRequestError } from '../types/errors.js';

const prisma = new PrismaClient();

export class AuthService {
  private authorizedEmails: Set<string>;

  constructor() {
    this.authorizedEmails = new Set(
      env.ADMIN_AUTHORIZED_EMAILS.split(',').map((e) => e.trim().toLowerCase())
    );
  }

  private hashCode(code: string): string {
    return crypto.createHash('sha256').update(code).digest('hex');
  }

  /**
   * Generates and sends a 6-digit login OTP for authorized admin email
   */
  async requestAdminOtp(rawEmail: string) {
    const email = rawEmail.trim().toLowerCase();

    if (!this.authorizedEmails.has(email)) {
      throw new UnauthorizedError('Unauthorized admin email address. Access denied.');
    }

    // Generate random 6-digit code (e.g. "849201")
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const codeHash = this.hashCode(otpCode);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate existing active OTPs for this email
    await prisma.adminOtp.updateMany({
      where: { email, consumed: false },
      data: { consumed: true },
    });

    // Store new OTP
    await prisma.adminOtp.create({
      data: {
        email,
        codeHash,
        expiresAt,
      },
    });

    // Ensure AdminUser record exists
    await prisma.adminUser.upsert({
      where: { email },
      create: {
        email,
        name: 'Shahjahan Rasel',
        role: 'SUPER_ADMIN',
      },
      update: {},
    });

    // Non-blocking asynchronous event dispatch for instant UI response
    setImmediate(() => {
      emailService.sendAdminOtp(email, otpCode).catch((err) => {
        console.error('⚠️ [AuthService] Asynchronous OTP email dispatch error:', err);
      });
    });

    return {
      success: true,
      message: 'Verification code dispatched to your admin email.',
      expiresInMinutes: 10,
    };
  }

  /**
   * Verifies the 6-digit OTP and issues a 4-hour JWT session token
   */
  async verifyAdminOtp(rawEmail: string, code: string) {
    const email = rawEmail.trim().toLowerCase();
    const codeClean = code.trim();

    if (!this.authorizedEmails.has(email)) {
      throw new UnauthorizedError('Unauthorized admin email address.');
    }

    if (!/^\d{6}$/.test(codeClean)) {
      throw new BadRequestError('Invalid verification code format. Must be 6 digits.');
    }

    const codeHash = this.hashCode(codeClean);

    // Look for active matching OTP
    const activeOtp = await prisma.adminOtp.findFirst({
      where: {
        email,
        codeHash,
        consumed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!activeOtp) {
      throw new UnauthorizedError('Invalid or expired verification code. Please request a new one.');
    }

    // Consume the OTP
    await prisma.adminOtp.update({
      where: { id: activeOtp.id },
      data: { consumed: true },
    });

    // Update last login
    const adminUser = await prisma.adminUser.update({
      where: { email },
      data: { lastLogin: new Date() },
    });

    // Issue signed 4-hour JWT token
    const token = jwt.sign(
      {
        sub: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
      env.JWT_SECRET,
      { expiresIn: '4h' }
    );

    return {
      success: true,
      token,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
    };
  }

  /**
   * Authenticates using Master Admin Secret Key and issues a 4-hour JWT session token
   */
  async loginWithAdminKey(rawEmail: string, adminKey: string) {
    const email = rawEmail.trim().toLowerCase();

    if (!this.authorizedEmails.has(email)) {
      throw new UnauthorizedError('Unauthorized admin email address. Access denied.');
    }

    if (!adminKey || adminKey.trim() !== env.ADMIN_SECRET_KEY) {
      throw new UnauthorizedError('Invalid master administrator security key.');
    }

    // Ensure AdminUser record exists
    const adminUser = await prisma.adminUser.upsert({
      where: { email },
      create: {
        email,
        name: email.split('@')[0].toUpperCase(),
        role: 'SUPER_ADMIN',
        lastLogin: new Date(),
      },
      update: {
        lastLogin: new Date(),
      },
    });

    // Issue signed 4-hour JWT token
    const token = jwt.sign(
      {
        sub: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
      env.JWT_SECRET,
      { expiresIn: '4h' }
    );

    return {
      success: true,
      token,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
    };
  }

  /**
   * Validates a JWT token and returns the admin profile
   */
  async validateToken(token: string) {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      if (!decoded || !decoded.email) {
        throw new UnauthorizedError('Invalid session token.');
      }

      const adminUser = await prisma.adminUser.findUnique({
        where: { email: decoded.email },
      });

      if (!adminUser) {
        throw new UnauthorizedError('Admin user not found.');
      }

      return {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      };
    } catch (err: any) {
      throw new UnauthorizedError('Session expired or invalid. Please log in again.');
    }
  }
}

export const authService = new AuthService();
