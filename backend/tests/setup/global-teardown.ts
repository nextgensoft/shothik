import { PrismaClient } from '@prisma/client';

/**
 * globalTeardown runs once after the entire Jest suite.
 * Cleans up all reports seeded during tests and disconnects.
 */
export default async function globalTeardown(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await prisma.report.deleteMany();
    console.log('\n🧹  Test DB cleaned up');
  } finally {
    await prisma.$disconnect();
  }
}
