import type { DirectoryRepository, AdminDirectoryQueryParams } from '../repositories/directory.repository.js';
import type { DirectoryQueryInput, SuggestEditInput } from '../schemas/directory.schema.js';
import { NotFoundError } from '../types/errors.js';

export class DirectoryService {
  constructor(private readonly repo: DirectoryRepository) {}

  getEntries(query: DirectoryQueryInput) {
    return this.repo.findMany(query);
  }

  getPaginatedAdmin(params: AdminDirectoryQueryParams) {
    return this.repo.findPaginatedAdmin(params);
  }

  async createEntry(data: {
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
    return this.repo.createEntry(data);
  }

  async updateEntry(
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
    const entry = await this.repo.findById(id);
    if (!entry) throw new NotFoundError('Directory entry');
    return this.repo.updateEntry(id, data);
  }

  async deleteEntry(id: string) {
    const entry = await this.repo.findById(id);
    if (!entry) throw new NotFoundError('Directory entry');
    return this.repo.deleteEntry(id);
  }

  async toggleVerification(id: string, isVerified: boolean) {
    const entry = await this.repo.findById(id);
    if (!entry) throw new NotFoundError('Directory entry');
    return this.repo.updateEntry(id, { isVerified });
  }

  async suggestEdit(entryId: string, data: SuggestEditInput) {
    const entry = await this.repo.findById(entryId);
    if (!entry) throw new NotFoundError('Directory entry');
    return this.repo.createSuggestion(entryId, data);
  }
}
