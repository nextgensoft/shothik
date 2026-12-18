import type { Request, Response, NextFunction } from 'express';
import { ApiError, ValidationError, ErrorCode } from '../types/errors.js';
import { env } from '../config/env.js';
import { allowedOrigins } from '../config/env.js';

/**
 * Unified error response shape:
 * { "success": false, "error": { "code": "...", "message": "...", "details"?: [...] } }
 */
interface ErrorBody {
  success: false;
  error: {
    code: ErrorCode | string;
    message: string;
    details?: Array<{ field: string; message: string }>;
    stack?: string | undefined;
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function globalErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // ── Operational API errors ────────────────────────────────────────────────
  if (err instanceof ApiError && err.isOperational) {
    const body: ErrorBody = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
    };

    if (err instanceof ValidationError) {
      body.error.details = err.errors;
    }

    if (env.NODE_ENV === 'development' && err.stack) {
      body.error.stack = err.stack;
    }

    res.status(err.statusCode).json(body);
    return;
  }

  // ── CORS rejection — cors package throws a plain Error, not ApiError ────
  if (err.message?.startsWith('CORS:')) {
    res.status(403).json({
      success: false,
      error: {
        code: 'CORS_REJECTED',
        message: `Origin not allowed. Permitted origins: ${allowedOrigins.join(', ')}`,
      },
    });
    return;
  }

  // ── Unknown / programmer errors ───────────────────────────────────────────
  console.error('[UNHANDLED ERROR]', err);

  res.status(500).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message:
        env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
      ...(env.NODE_ENV === 'development' && err.stack
        ? { stack: err.stack }
        : {}),
    },
  } satisfies ErrorBody);
}

/**
 * 404 handler — registered after all routes, before globalErrorHandler.
 */
export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new ApiError(`Cannot ${req.method} ${req.path}`, 404, ErrorCode.NOT_FOUND));
}
