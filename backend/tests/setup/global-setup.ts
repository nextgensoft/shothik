import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

/**
 * globalSetup runs once before the entire Jest test suite (in a separate process).
 * 1. Applies Prisma migrations to the test database.
 * 2. Seeds reference data (divisions, districts, upazilas, departments, complaint types)
 *    if not already present — idempotent via upsert.
 */
export default async function globalSetup(): Promise<void> {
  process.env['NODE_ENV'] = 'test';

  if (!process.env['DATABASE_URL']) {
    process.env['DATABASE_URL'] =
      'postgresql://shothik_user:shothik_pass@localhost:5432/shothik_test?schema=public';
  }

  try {
    console.log('\n⚙️  Applying Prisma migrations to test DB…');
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env },
    });

    // Seed reference data if empty (idempotent)
    const prisma = new PrismaClient({
      datasources: { db: { url: process.env['DATABASE_URL'] } },
    });

    const divisionCount = await prisma.division.count();
    if (divisionCount === 0) {
      console.log('🌱  Seeding reference data into test DB…');
      execSync('npx prisma db seed', {
        stdio: 'inherit',
        env: { ...process.env },
      });
      console.log('✅  Reference data seeded');
    } else {
      console.log(`ℹ️  Skipping seed — ${divisionCount} divisions already present`);
    }

    await prisma.$disconnect();
    console.log('✅  Test DB ready\n');
  } catch (err) {
    console.error('Failed to set up test DB:', err);
    throw err;
  }
}
