import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),

  // --- Required connections (fail-fast if missing) ---
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid PostgreSQL URL'),

  // Comma-separated list of allowed CORS origins.
  // e.g. "http://localhost:3000,https://shothik.app"
  // Must always include at least the local Next.js dev URL.
  FRONTEND_URL: z
    .string()
    .min(1, 'FRONTEND_URL must be set — add at least http://localhost:3000')
    .transform((val) =>
      val
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean),
    ),

  // --- Rate limiting ---
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),

  // --- Admin Moderation & Notifications ---
  ADMIN_SECRET_KEY: z.string().default('shothik-admin-2026'),
  JWT_SECRET: z.string().default('shothik-secure-admin-jwt-secret-2026'),
  ADMIN_AUTHORIZED_EMAILS: z.string().default('shahjahan.rasell@gmail.com'),
  
  // --- Email Delivery (SMTP) ---
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default('Shothik Admin <no-reply@shothik.com>'),

  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  ADMIN_WEBHOOK_URL: z.string().optional(),
});

const _parsed = EnvSchema.safeParse(process.env);

if (!_parsed.success) {
  console.error(
    '❌  Missing / invalid environment variables — backend cannot start:\n',
    JSON.stringify(_parsed.error.flatten().fieldErrors, null, 2),
  );
  process.exit(1);
}

export const env = _parsed.data;

// Derived convenience export so the CORS middleware doesn't re-split
export const allowedOrigins: string[] = env.FRONTEND_URL;
