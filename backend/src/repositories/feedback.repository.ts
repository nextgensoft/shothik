import type { PrismaClient, Feedback, FeedbackStatus } from '@prisma/client';
import type { CreateFeedbackInput } from '../schemas/feedback.schema.js';

export class FeedbackRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateFeedbackInput): Promise<Feedback> {
    return this.prisma.feedback.create({
      data: {
        name: data.name || null,
        message: data.message,
        rating: data.rating,
        category: data.category,
        status: 'PENDING',
      },
    });
  }

  async findApproved(limit = 50): Promise<Feedback[]> {
    return this.prisma.feedback.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async findAll(status?: FeedbackStatus): Promise<Feedback[]> {
    return this.prisma.feedback.findMany({
      ...(status ? { where: { status } } : {}),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Feedback | null> {
    return this.prisma.feedback.findUnique({
      where: { id },
    });
  }

  async updateStatus(id: string, status: FeedbackStatus): Promise<Feedback> {
    return this.prisma.feedback.update({
      where: { id },
      data: { status },
    });
  }
}
