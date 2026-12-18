import express, { type Application } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { swaggerDocument } from './config/swagger.js';
import { corsMiddleware } from './middlewares/cors.middleware.js';
import {
  globalErrorHandler,
  notFoundHandler,
} from './middlewares/errorHandler.middleware.js';

// ── Repositories ──────────────────────────────────────────────────────────────
import { LocationRepository } from './repositories/location.repository.js';
import { DepartmentRepository } from './repositories/department.repository.js';
import { ReportRepository } from './repositories/report.repository.js';
import { HeatmapRepository } from './repositories/heatmap.repository.js';
import { DirectoryRepository } from './repositories/directory.repository.js';
import { FeedbackRepository } from './repositories/feedback.repository.js';

// ── Services ───────────────────────────────────────────────────────────────────
import { LocationService } from './services/location.service.js';
import { DepartmentService } from './services/department.service.js';
import { ReportService } from './services/report.service.js';
import { HeatmapService } from './services/heatmap.service.js';
import { DirectoryService } from './services/directory.service.js';
import { FeedbackService } from './services/feedback.service.js';

// ── Controllers ───────────────────────────────────────────────────────────────
import { LocationController } from './controllers/location.controller.js';
import { DepartmentController } from './controllers/department.controller.js';
import { ReportController } from './controllers/report.controller.js';
import { HeatmapController } from './controllers/heatmap.controller.js';
import { DirectoryController } from './controllers/directory.controller.js';
import { AdminDirectoryController } from './controllers/admin-directory.controller.js';
import { FeedbackController } from './controllers/feedback.controller.js';
import { SystemController } from './controllers/system.controller.js';

// ── Routers ───────────────────────────────────────────────────────────────────
import { createLocationRouter } from './routes/location.routes.js';
import { createDepartmentRouter } from './routes/department.routes.js';
import { createReportRouter } from './routes/report.routes.js';
import { createHeatmapRouter } from './routes/heatmap.routes.js';
import { createDirectoryRouter } from './routes/directory.routes.js';
import { createAdminDirectoryRouter } from './routes/admin-directory.routes.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { createEventRouter } from './routes/event.routes.js';
import { createFeedbackRouter } from './routes/feedback.routes.js';
import { createSystemRouter } from './routes/system.routes.js';
import { createStatsRouter } from './routes/stats.routes.js';

export function createApp(): Application {
  const app = express();

  // Trust Vercel / Cloudflare reverse proxy headers (required by express-rate-limit v7)
  app.set('trust proxy', 1);

  // ─── Security headers ──────────────────────────────────────────────────────
  app.use(helmet());

  // ─── CORS — must come before routes and rate-limit ─────────────────────────
  app.use(corsMiddleware);

  // ─── Rate limiting ─────────────────────────────────────────────────────────
  // General rate limiter: generous quota for browsing read endpoints
  const generalLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS || 60000,
    max: env.RATE_LIMIT_MAX || 1000,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later.',
      },
    },
    skip: () => env.NODE_ENV === 'test',
  });
  app.use(generalLimiter);

  // Strict spam protection for POST report and feedback submissions
  const submitLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // max 5 submissions per 15 minutes per IP
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'অতিরিক্ত অনুরোধ। দয়া করে ১৫ মিনিট পর পুনরায় অভিযোগ বা মতামত জমা দিন। (Submission rate limit reached. Please try again later.)',
      },
    },
    skip: () => env.NODE_ENV === 'test',
  });

  // ─── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // ─── Request logging ───────────────────────────────────────────────────────
  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  // ─── Swagger UI ────────────────────────────────────────────────────────────
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, { customSiteTitle: 'Shothik API Docs' }),
  );

  // ─── Dependency Injection graph ────────────────────────────────────────────
  // Repositories
  const locationRepository   = new LocationRepository(prisma);
  const departmentRepository = new DepartmentRepository(prisma);
  const reportRepository     = new ReportRepository(prisma);
  const heatmapRepository    = new HeatmapRepository(prisma);
  const directoryRepository  = new DirectoryRepository(prisma);
  const feedbackRepository   = new FeedbackRepository(prisma);

  // Services
  const locationService   = new LocationService(locationRepository);
  const departmentService = new DepartmentService(departmentRepository);
  const reportService     = new ReportService(reportRepository, departmentRepository);
  const heatmapService    = new HeatmapService(heatmapRepository);
  const directoryService  = new DirectoryService(directoryRepository);
  const feedbackService   = new FeedbackService(feedbackRepository);

  // Controllers
  const locationController       = new LocationController(locationService);
  const departmentController     = new DepartmentController(departmentService);
  const reportController         = new ReportController(reportService);
  const heatmapController        = new HeatmapController(heatmapService);
  const directoryController      = new DirectoryController(directoryService);
  const adminDirectoryController = new AdminDirectoryController(directoryService);
  const feedbackController       = new FeedbackController(feedbackService);
  const systemController         = new SystemController();

  // ─── API routes ────────────────────────────────────────────────────────────
  app.use('/api/v1/auth',            createAuthRouter());
  app.use('/api/v1/locations',       createLocationRouter(locationController));
  app.use('/api/v1/departments',     createDepartmentRouter(departmentController));
  app.post('/api/v1/reports',        submitLimiter);
  app.use('/api/v1/reports',         createReportRouter(reportController));
  app.use('/api/v1/heatmap',         createHeatmapRouter(heatmapController));
  app.use('/api/v1/directory',       createDirectoryRouter(directoryController));
  app.use('/api/v1/admin/directory', createAdminDirectoryRouter(adminDirectoryController));
  app.use('/api/v1/events',          createEventRouter());
  app.post('/api/v1/feedback',       submitLimiter);
  app.use('/api/v1/feedback',        createFeedbackRouter(feedbackController));
  app.use('/api/v1/stats',           createStatsRouter());
  app.use('/api/v1/system',          createSystemRouter(systemController));

  // ─── Health check — Docker HEALTHCHECK / Coolify probe ─────────────────────
  app.get('/health', (_req, res) => {
    res.status(200).json({
      success: true,
      data: { status: 'ok', timestamp: new Date().toISOString() },
    });
  });

  // ─── Error handling (must be last) ─────────────────────────────────────────
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}

// Default export for Vercel's Express runtime (detects src/app.ts as entrypoint)
const app = createApp();
export default app;
