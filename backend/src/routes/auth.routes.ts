import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from '../controllers/auth.controller.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';
import { env } from '../config/env.js';

// Anti-Spam Rate Limiter for OTP Requests: Max 5 requests per 15 minutes per IP
const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many OTP requests. Please wait 15 minutes before requesting another code.',
    },
  },
  skip: () => env.NODE_ENV === 'test',
});

// Anti-Brute-Force Rate Limiter for OTP Verification: Max 5 attempts per 15 minutes per IP
const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many verification attempts. Account temporarily locked for 15 minutes to prevent brute-force attacks.',
    },
  },
  skip: () => env.NODE_ENV === 'test',
});

export function createAuthRouter(): Router {
  const router = Router();

  /**
   * POST /api/v1/auth/admin/request-otp
   * Request 6-digit verification code sent to authorized admin email
   * Rate limited: 5 requests / 15 minutes
   */
  router.post('/admin/request-otp', otpRequestLimiter, authController.requestOtp);

  /**
   * POST /api/v1/auth/admin/verify-otp
   * Verify 6-digit OTP and receive 4-hour JWT session token
   * Rate limited: 5 attempts / 15 minutes
   */
  router.post('/admin/verify-otp', otpVerifyLimiter, authController.verifyOtp);

  /**
   * POST /api/v1/auth/admin/login-key
   * Authenticate using Master Security Key and receive 4-hour JWT session token
   * Rate limited: 5 attempts / 15 minutes
   */
  router.post('/admin/login-key', otpVerifyLimiter, authController.loginWithKey);

  /**
   * GET /api/v1/auth/admin/me
   * Validate active session token and retrieve admin profile
   */
  router.get('/admin/me', requireAdmin, authController.getMe);

  return router;
}
