import type { DepartmentRepository } from '../repositories/department.repository.js';
import { NotFoundError } from '../types/errors.js';

export class DepartmentService {
  constructor(private readonly repo: DepartmentRepository) {}

  getAll() {
    return this.repo.findAll();
  }

  async getComplaintTypes(departmentId: string) {
    const dept = await this.repo.findById(departmentId);
    if (!dept) throw new NotFoundError('Department');
    const types = await this.repo.findComplaintTypesForDepartment(departmentId);
    return { department: dept, complaintTypes: types };
  }
}
