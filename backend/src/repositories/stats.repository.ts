import type { PrismaClient } from '@prisma/client';

export interface FinancialOverviewData {
  macro: {
    totalReports: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    maxBribeAmount: number;
    reportCountWithBribe: number;
    bribePercentageOfReports: number;
    byLossType: {
      type: string;
      labelEn: string;
      labelBn: string;
      totalAmount: number;
      count: number;
    }[];
  };
  departments: {
    departmentId: string;
    nameEn: string;
    nameBn: string;
    slug: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    maxBribeAmount: number;
    shareOfTotal: number;
    topComplaintType: {
      nameEn: string;
      nameBn: string;
    } | null;
  }[];
  divisions: {
    divisionId: string;
    nameEn: string;
    nameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
    shareOfTotal: number;
  }[];
  topDistricts: {
    districtId: string;
    nameEn: string;
    nameBn: string;
    divisionNameEn: string;
    divisionNameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
  }[];
  topComplaintTypes: {
    complaintTypeId: string;
    nameEn: string;
    nameBn: string;
    departmentNameEn: string;
    departmentNameBn: string;
    reportCount: number;
    totalBribeAmount: number;
    avgBribeAmount: number;
  }[];
}

const LOSS_TYPE_LABELS: Record<string, { en: string; bn: string }> = {
  DIRECT_BRIBE: { en: 'Direct Bribe / Kickback', bn: 'সরাসরি ঘুষ / উৎকোচ' },
  SPEED_MONEY: { en: 'Speed Money / File Movement', bn: 'স্পিড মানি / ফাইল ছাড়' },
  EXTORTION: { en: 'Extortion / Harassment Fee', bn: 'চাঁদাবাজি ও হয়রানি' },
  UNOFFICIAL_FEE: { en: 'Unofficial / Extra Counter Fee', bn: 'অতিরিক্ত বা অবৈধ ফি' },
  HARASSMENT_COST: { en: 'Service Delay & Harassment Cost', bn: 'ভোগান্তি ও আর্থিক ক্ষতি' },
};

export class StatsRepository {
  constructor(private readonly db: PrismaClient) {}

  async getFinancialOverview(): Promise<FinancialOverviewData> {
    // 1. Fetch verified reports with full geography and department relations
    const reports = await this.db.report.findMany({
      where: { status: 'VERIFIED' },
      select: {
        id: true,
        bribeAmount: true,
        lossType: true,
        departmentId: true,
        complaintTypeId: true,
        upazila: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
            district: {
              select: {
                id: true,
                nameEn: true,
                nameBn: true,
                division: {
                  select: {
                    id: true,
                    nameEn: true,
                    nameBn: true,
                  },
                },
              },
            },
          },
        },
        department: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
            slug: true,
          },
        },
        complaintType: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
          },
        },
      },
    });

    const totalReports = reports.length;
    let totalBribeAmount = 0;
    let maxBribeAmount = 0;
    let reportCountWithBribe = 0;

    const lossTypeMap = new Map<string, { totalAmount: number; count: number }>();
    const deptStatsMap = new Map<
      string,
      {
        nameEn: string;
        nameBn: string;
        slug: string;
        reportCount: number;
        totalBribeAmount: number;
        maxBribeAmount: number;
        bribeCount: number;
        complaintTypeCounts: Map<string, { nameEn: string; nameBn: string; count: number }>;
      }
    >();

    const divStatsMap = new Map<
      string,
      {
        nameEn: string;
        nameBn: string;
        reportCount: number;
        totalBribeAmount: number;
        bribeCount: number;
      }
    >();

    const distStatsMap = new Map<
      string,
      {
        nameEn: string;
        nameBn: string;
        divisionNameEn: string;
        divisionNameBn: string;
        reportCount: number;
        totalBribeAmount: number;
        bribeCount: number;
      }
    >();

    const ctStatsMap = new Map<
      string,
      {
        nameEn: string;
        nameBn: string;
        departmentNameEn: string;
        departmentNameBn: string;
        reportCount: number;
        totalBribeAmount: number;
        bribeCount: number;
      }
    >();

    for (const r of reports) {
      const amount = r.bribeAmount || 0;
      if (amount > 0) {
        totalBribeAmount += amount;
        reportCountWithBribe++;
        if (amount > maxBribeAmount) maxBribeAmount = amount;
      }

      // Loss Type Breakdown
      const lt = r.lossType || 'DIRECT_BRIBE';
      const curLt = lossTypeMap.get(lt) || { totalAmount: 0, count: 0 };
      curLt.totalAmount += amount;
      curLt.count += 1;
      lossTypeMap.set(lt, curLt);

      // Department Stats
      const deptId = r.departmentId;
      if (!deptStatsMap.has(deptId)) {
        deptStatsMap.set(deptId, {
          nameEn: r.department.nameEn,
          nameBn: r.department.nameBn,
          slug: r.department.slug,
          reportCount: 0,
          totalBribeAmount: 0,
          maxBribeAmount: 0,
          bribeCount: 0,
          complaintTypeCounts: new Map(),
        });
      }
      const deptStat = deptStatsMap.get(deptId)!;
      deptStat.reportCount++;
      deptStat.totalBribeAmount += amount;
      if (amount > 0) {
        deptStat.bribeCount++;
        if (amount > deptStat.maxBribeAmount) deptStat.maxBribeAmount = amount;
      }

      // Track top complaint type per department
      const ctId = r.complaintTypeId;
      const ctEntry = deptStat.complaintTypeCounts.get(ctId) || {
        nameEn: r.complaintType.nameEn,
        nameBn: r.complaintType.nameBn,
        count: 0,
      };
      ctEntry.count++;
      deptStat.complaintTypeCounts.set(ctId, ctEntry);

      // Division Stats
      const div = r.upazila.district.division;
      if (!divStatsMap.has(div.id)) {
        divStatsMap.set(div.id, {
          nameEn: div.nameEn,
          nameBn: div.nameBn,
          reportCount: 0,
          totalBribeAmount: 0,
          bribeCount: 0,
        });
      }
      const divStat = divStatsMap.get(div.id)!;
      divStat.reportCount++;
      divStat.totalBribeAmount += amount;
      if (amount > 0) divStat.bribeCount++;

      // District Stats
      const dist = r.upazila.district;
      if (!distStatsMap.has(dist.id)) {
        distStatsMap.set(dist.id, {
          nameEn: dist.nameEn,
          nameBn: dist.nameBn,
          divisionNameEn: div.nameEn,
          divisionNameBn: div.nameBn,
          reportCount: 0,
          totalBribeAmount: 0,
          bribeCount: 0,
        });
      }
      const distStat = distStatsMap.get(dist.id)!;
      distStat.reportCount++;
      distStat.totalBribeAmount += amount;
      if (amount > 0) distStat.bribeCount++;

      // Complaint Type Stats
      if (!ctStatsMap.has(ctId)) {
        ctStatsMap.set(ctId, {
          nameEn: r.complaintType.nameEn,
          nameBn: r.complaintType.nameBn,
          departmentNameEn: r.department.nameEn,
          departmentNameBn: r.department.nameBn,
          reportCount: 0,
          totalBribeAmount: 0,
          bribeCount: 0,
        });
      }
      const ctStat = ctStatsMap.get(ctId)!;
      ctStat.reportCount++;
      ctStat.totalBribeAmount += amount;
      if (amount > 0) ctStat.bribeCount++;
    }

    const avgBribeAmount =
      reportCountWithBribe > 0 ? Math.round(totalBribeAmount / reportCountWithBribe) : 0;
    const bribePercentageOfReports =
      totalReports > 0 ? Math.round((reportCountWithBribe / totalReports) * 100) : 0;

    // Build Loss Types Array
    const byLossType = Array.from(lossTypeMap.entries()).map(([type, stats]) => ({
      type,
      labelEn: LOSS_TYPE_LABELS[type]?.en || type,
      labelBn: LOSS_TYPE_LABELS[type]?.bn || type,
      totalAmount: stats.totalAmount,
      count: stats.count,
    }));

    // Build Departments Array sorted by total bribe amount
    const departments = Array.from(deptStatsMap.entries())
      .map(([departmentId, stat]) => {
        // Find top complaint type
        let topCt: { nameEn: string; nameBn: string } | null = null;
        let maxCtCount = 0;
        for (const ct of stat.complaintTypeCounts.values()) {
          if (ct.count > maxCtCount) {
            maxCtCount = ct.count;
            topCt = { nameEn: ct.nameEn, nameBn: ct.nameBn };
          }
        }

        const avgBribe =
          stat.bribeCount > 0 ? Math.round(stat.totalBribeAmount / stat.bribeCount) : 0;
        const shareOfTotal =
          totalBribeAmount > 0
            ? Number(((stat.totalBribeAmount / totalBribeAmount) * 100).toFixed(1))
            : 0;

        return {
          departmentId,
          nameEn: stat.nameEn,
          nameBn: stat.nameBn,
          slug: stat.slug,
          reportCount: stat.reportCount,
          totalBribeAmount: stat.totalBribeAmount,
          avgBribeAmount: avgBribe,
          maxBribeAmount: stat.maxBribeAmount,
          shareOfTotal,
          topComplaintType: topCt,
        };
      })
      .sort((a, b) => b.totalBribeAmount - a.totalBribeAmount || b.reportCount - a.reportCount);

    // Build Divisions Array
    const divisions = Array.from(divStatsMap.entries())
      .map(([divisionId, stat]) => {
        const avgBribe =
          stat.bribeCount > 0 ? Math.round(stat.totalBribeAmount / stat.bribeCount) : 0;
        const shareOfTotal =
          totalBribeAmount > 0
            ? Number(((stat.totalBribeAmount / totalBribeAmount) * 100).toFixed(1))
            : 0;

        return {
          divisionId,
          nameEn: stat.nameEn,
          nameBn: stat.nameBn,
          reportCount: stat.reportCount,
          totalBribeAmount: stat.totalBribeAmount,
          avgBribeAmount: avgBribe,
          shareOfTotal,
        };
      })
      .sort((a, b) => b.totalBribeAmount - a.totalBribeAmount || b.reportCount - a.reportCount);

    // Build Top Districts Array (Top 10)
    const topDistricts = Array.from(distStatsMap.entries())
      .map(([districtId, stat]) => ({
        districtId,
        nameEn: stat.nameEn,
        nameBn: stat.nameBn,
        divisionNameEn: stat.divisionNameEn,
        divisionNameBn: stat.divisionNameBn,
        reportCount: stat.reportCount,
        totalBribeAmount: stat.totalBribeAmount,
        avgBribeAmount:
          stat.bribeCount > 0 ? Math.round(stat.totalBribeAmount / stat.bribeCount) : 0,
      }))
      .sort((a, b) => b.totalBribeAmount - a.totalBribeAmount || b.reportCount - a.reportCount)
      .slice(0, 10);

    // Build Top Complaint Types (Top 10)
    const topComplaintTypes = Array.from(ctStatsMap.entries())
      .map(([complaintTypeId, stat]) => ({
        complaintTypeId,
        nameEn: stat.nameEn,
        nameBn: stat.nameBn,
        departmentNameEn: stat.departmentNameEn,
        departmentNameBn: stat.departmentNameBn,
        reportCount: stat.reportCount,
        totalBribeAmount: stat.totalBribeAmount,
        avgBribeAmount:
          stat.bribeCount > 0 ? Math.round(stat.totalBribeAmount / stat.bribeCount) : 0,
      }))
      .sort((a, b) => b.totalBribeAmount - a.totalBribeAmount || b.reportCount - a.reportCount)
      .slice(0, 10);

    return {
      macro: {
        totalReports,
        totalBribeAmount,
        avgBribeAmount,
        maxBribeAmount,
        reportCountWithBribe,
        bribePercentageOfReports,
        byLossType,
      },
      departments,
      divisions,
      topDistricts,
      topComplaintTypes,
    };
  }
}
