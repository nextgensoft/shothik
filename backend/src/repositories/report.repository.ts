import type { PrismaClient, Prisma, ReportStatus } from '@prisma/client';
import type { CreateReportInput, ReportQueryInput, VoteInput } from '../schemas/report.schema.js';

// ─── Full report select shape ─────────────────────────────────────────────────
const FULL_REPORT_SELECT = {
  id: true,
  description: true,
  bribeAmount: true,
  lossType: true,
  upvotes: true,
  downvotes: true,
  status: true,
  moderationRisk: true,
  isFlagged: true,
  flagReason: true,
  createdAt: true,
  updatedAt: true,
  upazila: {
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
    },
  },
  department: {
    select: { id: true, nameEn: true, nameBn: true, slug: true },
  },
  complaintType: {
    select: { id: true, nameEn: true, nameBn: true, isUniversal: true },
  },
} satisfies Prisma.ReportSelect;

export type ReportWithRelations = Prisma.ReportGetPayload<{
  select: typeof FULL_REPORT_SELECT;
}>;

export interface CreateReportData extends CreateReportInput {
  moderationRisk?: 'CLEAN' | 'MEDIUM' | 'HIGH';
  isFlagged?: boolean;
  flagReason?: string | null;
}

export class ReportRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(data: CreateReportData): Promise<ReportWithRelations> {
    return this.db.report.create({
      data: {
        description: data.description,
        upazilaId: data.upazilaId,
        departmentId: data.departmentId,
        complaintTypeId: data.complaintTypeId,
        bribeAmount: data.bribeAmount ?? null,
        lossType: data.lossType ?? 'DIRECT_BRIBE',
        moderationRisk: data.moderationRisk ?? 'CLEAN',
        isFlagged: data.isFlagged ?? false,
        flagReason: data.flagReason ?? null,
      },
      select: FULL_REPORT_SELECT,
    });
  }

  async findRecentByUpazilaAndDept(
    upazilaId: string,
    departmentId: string,
    sinceMinutes = 120
  ): Promise<string[]> {
    const since = new Date(Date.now() - sinceMinutes * 60 * 1000);
    const reports = await this.db.report.findMany({
      where: {
        upazilaId,
        departmentId,
        createdAt: { gte: since },
      },
      select: { description: true },
      take: 20,
    });
    return reports.map((r) => r.description);
  }

  async findMany(query: ReportQueryInput): Promise<{
    data: ReportWithRelations[];
    total: number;
  }> {
    const where = this.buildWhere(query);
    const [data, total] = await this.db.$transaction([
      this.db.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: query.limit,
        skip: query.offset,
        select: FULL_REPORT_SELECT,
      }),
      this.db.report.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: string): Promise<ReportWithRelations | null> {
    return this.db.report.findUnique({
      where: { id },
      select: FULL_REPORT_SELECT,
    });
  }

  async updateStatus(
    id: string,
    status: ReportStatus,
  ): Promise<ReportWithRelations | null> {
    const exists = await this.db.report.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) return null;

    return this.db.report.update({
      where: { id },
      data: { status },
      select: FULL_REPORT_SELECT,
    });
  }

  async vote(id: string, action: VoteInput['action']): Promise<ReportWithRelations | null> {
    // Verify exists first to return null instead of throwing P2025
    const exists = await this.db.report.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) return null;

    return this.db.report.update({
      where: { id },
      data:
        action === 'UPVOTE'
          ? { upvotes: { increment: 1 } }
          : { downvotes: { increment: 1 } },
      select: FULL_REPORT_SELECT,
    });
  }

  private buildWhere(query: ReportQueryInput): Prisma.ReportWhereInput {
    const where: Prisma.ReportWhereInput = {};

    if (query.upazilaId)      where.upazilaId = query.upazilaId;
    if (query.departmentId)   where.departmentId = query.departmentId;
    if (query.complaintTypeId) where.complaintTypeId = query.complaintTypeId;

    // Filter by status (defaults to VERIFIED for public feed if not explicitly queried)
    if (query.status) {
      where.status = query.status;
    } else {
      where.status = 'VERIFIED';
    }

    // Filter by district or division via nested upazila relation
    if (query.districtId || query.divisionId) {
      where.upazila = {
        ...(query.districtId ? { districtId: query.districtId } : {}),
        ...(query.divisionId
          ? { district: { divisionId: query.divisionId } }
          : {}),
      };
    }

    // Filter by bribe amount
    if (query.hasBribeAmount) {
      where.bribeAmount = { gt: 0 };
    }
    if (query.minBribeAmount !== undefined || query.maxBribeAmount !== undefined) {
      where.bribeAmount = {
        ...(query.minBribeAmount !== undefined ? { gte: query.minBribeAmount } : {}),
        ...(query.maxBribeAmount !== undefined ? { lte: query.maxBribeAmount } : {}),
      };
    }

    return where;
  }
}
