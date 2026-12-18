import type { PrismaClient } from '@prisma/client';

export interface HeatmapPoint {
  upazilaId: string;
  upazilaNameEn: string;
  upazilaNameBn: string;
  districtId: string;
  districtNameEn: string;
  districtNameBn: string;
  divisionId: string;
  divisionNameEn: string;
  divisionNameBn: string;
  latitude: number | null;
  longitude: number | null;
  reportCount: number;
  totalBribeAmount: number;
  avgBribeAmount: number;
  maxBribeAmount: number;
  topDepartmentNameEn: string | null;
  topDepartmentNameBn: string | null;
}

export class HeatmapRepository {
  constructor(private readonly db: PrismaClient) {}

  /**
   * Returns one row per upazila that has at least 1 report.
   * Optionally filtered by departmentId.
   */
  async getHeatmapData(departmentId?: string): Promise<HeatmapPoint[]> {
    // Get all upazilas with report counts and financial data
    const upazilas = await this.db.upazila.findMany({
      select: {
        id: true,
        nameEn: true,
        nameBn: true,
        latitude: true,
        longitude: true,
        district: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
            division: {
              select: { id: true, nameEn: true, nameBn: true },
            },
          },
        },
        reports: {
          where: {
            status: 'VERIFIED',
            ...(departmentId ? { departmentId } : {}),
          },
          select: { departmentId: true, bribeAmount: true },
        },
      },
    });

    // Get all departments for name lookup
    const departments = await this.db.department.findMany({
      select: { id: true, nameEn: true, nameBn: true },
    });
    const deptMap = new Map(departments.map((d) => [d.id, d]));

    return upazilas
      .filter((u) => u.reports.length > 0)
      .map((u) => {
        // Find the most frequent department in this upazila
        const deptFreq = new Map<string, number>();
        let totalBribe = 0;
        let maxBribe = 0;
        let countWithBribe = 0;

        for (const r of u.reports) {
          deptFreq.set(r.departmentId, (deptFreq.get(r.departmentId) ?? 0) + 1);
          if (r.bribeAmount && r.bribeAmount > 0) {
            totalBribe += r.bribeAmount;
            if (r.bribeAmount > maxBribe) maxBribe = r.bribeAmount;
            countWithBribe++;
          }
        }
        const topDeptId = [...deptFreq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
        const topDept = topDeptId ? deptMap.get(topDeptId) : null;
        const avgBribe = countWithBribe > 0 ? Math.round(totalBribe / countWithBribe) : 0;

        return {
          upazilaId: u.id,
          upazilaNameEn: u.nameEn,
          upazilaNameBn: u.nameBn,
          districtId: u.district.id,
          districtNameEn: u.district.nameEn,
          districtNameBn: u.district.nameBn,
          divisionId: u.district.division.id,
          divisionNameEn: u.district.division.nameEn,
          divisionNameBn: u.district.division.nameBn,
          latitude: u.latitude,
          longitude: u.longitude,
          reportCount: u.reports.length,
          totalBribeAmount: totalBribe,
          avgBribeAmount: avgBribe,
          maxBribeAmount: maxBribe,
          topDepartmentNameEn: topDept?.nameEn ?? null,
          topDepartmentNameBn: topDept?.nameBn ?? null,
        };
      })
      .sort((a, b) => b.reportCount - a.reportCount);
  }
}
