import { PrismaClient } from '@prisma/client';
import { StatsRepository } from './repositories/stats.repository.js';

const db = new PrismaClient();
const repo = new StatsRepository(db);

async function run() {
  const res = await repo.getFinancialOverview();
  console.log('=== MACRO FINANCIAL METRICS ===');
  console.log(JSON.stringify(res.macro, null, 2));

  console.log('\n=== TOP CORRUPT DEPARTMENTS (EXTORTION RANKINGS) ===');
  res.departments.forEach((d, idx) => {
    console.log(`${idx + 1}. ${d.nameEn} (${d.nameBn}): ৳${d.totalBribeAmount.toLocaleString()} [${d.shareOfTotal}% share, ${d.reportCount} reports, avg: ৳${d.avgBribeAmount.toLocaleString()}]`);
  });

  console.log('\n=== DIVISION IMPACT ===');
  res.divisions.forEach((div) => {
    console.log(`• ${div.nameEn}: ৳${div.totalBribeAmount.toLocaleString()} (${div.shareOfTotal}%)`);
  });

  console.log('\n=== TOP 10 BLACKSPOT DISTRICTS ===');
  res.topDistricts.forEach((dist, idx) => {
    console.log(`${idx + 1}. ${dist.nameEn} (${dist.divisionNameEn}): ৳${dist.totalBribeAmount.toLocaleString()} (${dist.reportCount} reports)`);
  });

  await db.$disconnect();
}

run().catch(console.error);
