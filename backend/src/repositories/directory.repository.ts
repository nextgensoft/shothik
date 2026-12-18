import type { PrismaClient, Prisma } from '@prisma/client';
import type { DirectoryQueryInput, SuggestEditInput } from '../schemas/directory.schema.js';

const ENTRY_SELECT = {
  id: true,
  officerName: true,
  officerTitle: true,
  phone: true,
  mobile: true,
  email: true,
  office: true,
  roomNo: true,
  address: true,
  isVerified: true,
  lastVerifiedAt: true,
  createdAt: true,
  updatedAt: true,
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
          division: { select: { id: true, nameEn: true, nameBn: true } },
        },
      },
    },
  },
  department: {
    select: { id: true, nameEn: true, nameBn: true, slug: true },
  },
};

export interface AdminDirectoryQueryParams {
  search?: string | undefined;
  divisionId?: string | undefined;
  districtId?: string | undefined;
  upazilaId?: string | undefined;
  departmentId?: string | undefined;
  isVerified?: boolean | undefined;
  page?: number | undefined;
  limit?: number | undefined;
}

export class DirectoryRepository {
  constructor(private readonly db: PrismaClient) {}

  findMany(query: DirectoryQueryInput) {
    return this.db.directoryEntry.findMany({
      where: {
        isVerified: true,
        ...(query.upazilaId ? { upazilaId: query.upazilaId } : {}),
        ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      },
      orderBy: { department: { nameEn: 'asc' } },
      select: ENTRY_SELECT,
    });
  }

  findById(id: string) {
    return this.db.directoryEntry.findUnique({
      where: { id },
      select: ENTRY_SELECT,
    });
  }

  async findPaginatedAdmin(params: AdminDirectoryQueryParams) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 15));
    const skip = (page - 1) * limit;

    const where: Prisma.DirectoryEntryWhereInput = {};

    if (params.upazilaId) {
      where.upazilaId = params.upazilaId;
    } else if (params.districtId) {
      where.upazila = { districtId: params.districtId };
    } else if (params.divisionId) {
      where.upazila = { district: { divisionId: params.divisionId } };
    }

    if (params.departmentId) {
      where.departmentId = params.departmentId;
    }

    if (typeof params.isVerified === 'boolean') {
      where.isVerified = params.isVerified;
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { officerName: { contains: q, mode: 'insensitive' } },
        { officerTitle: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { mobile: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { office: { contains: q, mode: 'insensitive' } },
        { address: { contains: q, mode: 'insensitive' } },
        { department: { nameEn: { contains: q, mode: 'insensitive' } } },
        { department: { nameBn: { contains: q, mode: 'insensitive' } } },
        { upazila: { nameEn: { contains: q, mode: 'insensitive' } } },
        { upazila: { nameBn: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [items, totalCount] = await Promise.all([
      this.db.directoryEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ updatedAt: 'desc' }, { officerName: 'asc' }],
        select: ENTRY_SELECT,
      }),
      this.db.directoryEntry.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  createEntry(data: {
    upazilaId: string;
    departmentId: string;
    officerName: string;
    officerTitle: string;
    phone?: string | null;
    mobile?: string | null;
    email?: string | null;
    office?: string | null;
    roomNo?: string | null;
    address?: string | null;
    isVerified?: boolean;
  }) {
    return this.db.directoryEntry.create({
      data: {
        upazilaId: data.upazilaId,
        departmentId: data.departmentId,
        officerName: data.officerName,
        officerTitle: data.officerTitle,
        phone: data.phone || null,
        mobile: data.mobile || null,
        email: data.email || null,
        office: data.office || null,
        roomNo: data.roomNo || null,
        address: data.address || null,
        isVerified: data.isVerified ?? true,
        lastVerifiedAt: data.isVerified ? new Date() : null,
      },
      select: ENTRY_SELECT,
    });
  }

  updateEntry(
    id: string,
    data: {
      upazilaId?: string | undefined;
      departmentId?: string | undefined;
      officerName?: string | undefined;
      officerTitle?: string | undefined;
      phone?: string | null | undefined;
      mobile?: string | null | undefined;
      email?: string | null | undefined;
      office?: string | null | undefined;
      roomNo?: string | null | undefined;
      address?: string | null | undefined;
      isVerified?: boolean | undefined;
    }
  ) {
    return this.db.directoryEntry.update({
      where: { id },
      data: {
        ...(data.upazilaId ? { upazilaId: data.upazilaId } : {}),
        ...(data.departmentId ? { departmentId: data.departmentId } : {}),
        ...(data.officerName ? { officerName: data.officerName } : {}),
        ...(data.officerTitle ? { officerTitle: data.officerTitle } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.mobile !== undefined ? { mobile: data.mobile } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.office !== undefined ? { office: data.office } : {}),
        ...(data.roomNo !== undefined ? { roomNo: data.roomNo } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.isVerified !== undefined
          ? {
              isVerified: data.isVerified,
              lastVerifiedAt: data.isVerified ? new Date() : null,
            }
          : {}),
      },
      select: ENTRY_SELECT,
    });
  }

  deleteEntry(id: string) {
    return this.db.directoryEntry.delete({
      where: { id },
    });
  }

  createSuggestion(entryId: string, data: SuggestEditInput) {
    return this.db.directoryEditSuggestion.create({
      data: {
        entryId,
        suggestedName: data.suggestedName ?? null,
        suggestedTitle: data.suggestedTitle ?? null,
        suggestedPhone: data.suggestedPhone ?? null,
        suggestedMobile: data.suggestedMobile ?? null,
        suggestedEmail: data.suggestedEmail ?? null,
        suggestedOffice: data.suggestedOffice ?? null,
        suggestedRoomNo: data.suggestedRoomNo ?? null,
        suggestedAddress: data.suggestedAddress ?? null,
        reason: data.reason ?? null,
      },
    });
  }
}
