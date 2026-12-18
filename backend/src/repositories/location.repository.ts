import type { PrismaClient } from '@prisma/client';

export class LocationRepository {
  constructor(private readonly db: PrismaClient) {}

  findAllDivisions() {
    return this.db.division.findMany({
      orderBy: { nameEn: 'asc' },
      select: { id: true, nameEn: true, nameBn: true },
    });
  }

  findDistrictsByDivision(divisionId: string) {
    return this.db.district.findMany({
      where: { divisionId },
      orderBy: { nameEn: 'asc' },
      select: {
        id: true,
        nameEn: true,
        nameBn: true,
        divisionId: true,
      },
    });
  }

  findUpazilasByDistrict(districtId: string) {
    return this.db.upazila.findMany({
      where: { districtId },
      orderBy: { nameEn: 'asc' },
      select: {
        id: true,
        nameEn: true,
        nameBn: true,
        districtId: true,
        latitude: true,
        longitude: true,
      },
    });
  }

  findDivisionById(id: string) {
    return this.db.division.findUnique({ where: { id } });
  }

  findDistrictById(id: string) {
    return this.db.district.findUnique({ where: { id } });
  }
}
