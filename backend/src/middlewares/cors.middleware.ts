import cors from 'cors';
import { allowedOrigins } from '../config/env.js';

/**
 * Strict CORS middleware.
 *
 * - Validates the `Origin` header against the FRONTEND_URL whitelist.
 * - Same-origin / no-origin requests (e.g. server-to-server, health probes) pass through.
 * - Allows credentials so the Next.js frontend can send cookies / auth headers in the future.
 */
export const corsMiddleware = cors({
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) => {
    // No origin = same-origin request or server-to-server (always allow)
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(
        new Error(
          `CORS: origin '${origin}' is not in the allowed list. ` +
            `Add it to FRONTEND_URL in your .env`,
        ),
      );
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'x-admin-key',
    'X-Admin-Key',
  ],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  credentials: true,
  maxAge: 86_400, // preflight cache: 24 h
});
