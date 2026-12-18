import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`🚀 Shothik API running on port ${env.PORT} [${env.NODE_ENV}]`);
  console.log(`📖 Swagger UI: http://localhost:${env.PORT}/api/docs`);
});

// ─── Graceful Shutdown ─────────────────────────────────────────────────────
// Ensures in-flight requests complete and the Prisma connection pool is drained
// before the process exits (critical for zero-downtime Coolify deploys).

async function shutdown(signal: string): Promise<void> {
  console.log(`\n${signal} received — shutting down gracefully…`);

  server.close(async () => {
    try {
      await prisma.$disconnect();
      console.log('✅  Prisma disconnected');
      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  });

  // Force exit after 10 s if graceful shutdown hangs
  setTimeout(() => {
    console.error('⏰  Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  void shutdown('unhandledRejection');
});
