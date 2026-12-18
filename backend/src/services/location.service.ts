import type { LocationRepository } from '../repositories/location.repository.js';
import { NotFoundError } from '../types/errors.js';

export class LocationService {
  constructor(private readonly repo: LocationRepository) {}

  getDivisions() {
    return this.repo.findAllDivisions();
  }

  async getDistricts(divisionId: string) {
    const division = await this.repo.findDivisionById(divisionId);
    if (!division) throw new NotFoundError('Division');
    return this.repo.findDistrictsByDivision(divisionId);
  }

  async getUpazilas(districtId: string) {
    const district = await this.repo.findDistrictById(districtId);
    if (!district) throw new NotFoundError('District');
    return this.repo.findUpazilasByDistrict(districtId);
  }
}
