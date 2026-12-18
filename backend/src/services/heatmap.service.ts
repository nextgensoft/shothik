import type { HeatmapRepository } from '../repositories/heatmap.repository.js';
import { prisma } from '../config/prisma.js';
import { NotFoundError } from '../types/errors.js';

export class HeatmapService {
  constructor(private readonly repo: HeatmapRepository) {}

  async getHeatmap(departmentId?: string) {
    if (departmentId) {
      const dept = await prisma.department.findUnique({
        where: { id: departmentId },
        select: { id: true },
      });
      if (!dept) throw new NotFoundError('Department');
    }

    const points = await this.repo.getHeatmapData(departmentId);

    const totalReports = points.reduce((s, p) => s + p.reportCount, 0);
    const totalBribeAmount = points.reduce((s, p) => s + p.totalBribeAmount, 0);
    const avgBribeAmount = totalReports > 0 ? Math.round(totalBribeAmount / totalReports) : 0;

    return {
      points,
      meta: {
        totalReports,
        totalBribeAmount,
        avgBribeAmount,
        upazilaCount: points.length,
        filteredByDepartment: departmentId ?? null,
      },
    };
  }
}
