import type { PrismaClient } from '@prisma/client';

export class DepartmentRepository {
  constructor(private readonly db: PrismaClient) {}

  findAll() {
    return this.db.department.findMany({
      orderBy: { nameEn: 'asc' },
      select: {
        id: true,
        nameEn: true,
        nameBn: true,
        slug: true,
      },
    });
  }

  findById(id: string) {
    return this.db.department.findUnique({
      where: { id },
      select: { id: true, nameEn: true, nameBn: true, slug: true },
    });
  }

  /**
   * Returns complaint types specific to this department PLUS all universal types.
   * This gives the frontend everything it needs for the dynamic dropdown in one call.
   */
  findComplaintTypesForDepartment(departmentId: string) {
    return this.db.complaintType.findMany({
      where: {
        OR: [{ departmentId }, { isUniversal: true }],
      },
      orderBy: [{ isUniversal: 'asc' }, { nameEn: 'asc' }],
      select: {
        id: true,
        nameEn: true,
        nameBn: true,
        isUniversal: true,
        departmentId: true,
      },
    });
  }

  validateComplaintTypeForDepartment(
    complaintTypeId: string,
    departmentId: string,
  ) {
    return this.db.complaintType.findFirst({
      where: {
        id: complaintTypeId,
        OR: [{ departmentId }, { isUniversal: true }],
      },
      select: { id: true },
    });
  }
}
