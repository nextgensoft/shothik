import type { FeedbackRepository } from '../repositories/feedback.repository.js';
import type { CreateFeedbackInput } from '../schemas/feedback.schema.js';
import type { FeedbackStatus } from '@prisma/client';
import { NotFoundError } from '../types/errors.js';

export class FeedbackService {
  constructor(private readonly repo: FeedbackRepository) {}

  async submitFeedback(input: CreateFeedbackInput) {
    return this.repo.create(input);
  }

  async getApprovedFeedbacks(limit = 50) {
    return this.repo.findApproved(limit);
  }

  async getAllFeedbacksForAdmin(status?: FeedbackStatus) {
    return this.repo.findAll(status);
  }

  async updateFeedbackStatus(id: string, status: FeedbackStatus) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError('Feedback');
    }
    return this.repo.updateStatus(id, status);
  }
}
