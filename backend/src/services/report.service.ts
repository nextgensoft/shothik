import type { ReportRepository } from '../repositories/report.repository.js';
import type { DepartmentRepository } from '../repositories/department.repository.js';
import type {
  CreateReportInput,
  ReportQueryInput,
  VoteInput,
  UpdateReportStatusInput,
} from '../schemas/report.schema.js';
import { NotFoundError, BadRequestError } from '../types/errors.js';
import { prisma } from '../config/prisma.js';
import { NotificationService } from './notification.service.js';
import { eventService } from './event.service.js';
import { analyzeReportContent } from '../utils/moderation.util.js';

export class ReportService {
  constructor(
    private readonly reportRepo: ReportRepository,
    private readonly deptRepo: DepartmentRepository,
  ) {}

  async createReport(data: CreateReportInput) {
    // Validate upazila exists
    const upazila = await prisma.upazila.findUnique({
      where: { id: data.upazilaId },
      select: { id: true },
    });
    if (!upazila) throw new NotFoundError('Upazila');

    // Validate department exists
    const dept = await this.deptRepo.findById(data.departmentId);
    if (!dept) throw new NotFoundError('Department');

    // Validate complaint type is valid for this department (or is universal)
    const validType = await this.deptRepo.validateComplaintTypeForDepartment(
      data.complaintTypeId,
      data.departmentId,
    );
    if (!validType) {
      throw new BadRequestError(
        'complaintTypeId is not valid for the selected department. ' +
          'Choose a department-specific or universal complaint type.',
      );
    }

    // ── Stage 2: Automated Content Moderation & Anti-Spam Pipeline ──
    const recentDescriptions = await this.reportRepo.findRecentByUpazilaAndDept(
      data.upazilaId,
      data.departmentId,
      120 // past 2 hours
    );

    const moderation = analyzeReportContent(data.description, recentDescriptions);

    // Immediate Hard-Rejection for Severe Hate Speech, Slurs or Violence Incitement
    if (moderation.isSevereViolation) {
      throw new BadRequestError(
        moderation.violationReason ||
          'প্রতিবেদনটিতে আপত্তিকর বা নিষিদ্ধ শব্দাবলি চিহ্নিত হয়েছে।'
      );
    }

    // Create report with structured moderation flags
    const created = await this.reportRepo.create({
      description: moderation.normalizedText || data.description,
      upazilaId: data.upazilaId,
      departmentId: data.departmentId,
      complaintTypeId: data.complaintTypeId,
      bribeAmount: data.bribeAmount ?? null,
      lossType: data.lossType ?? 'DIRECT_BRIBE',
      moderationRisk: moderation.riskLevel,
      isFlagged: moderation.isFlagged,
      flagReason: moderation.flags.length > 0 ? moderation.flags.join(' • ') : null,
    });

    // Asynchronously dispatch admin alert (Telegram, Webhook, Console)
    NotificationService.notifyNewReport(created).catch((err) =>
      console.error('Notification dispatch error:', err)
    );

    // Broadcast SSE event for live admin dashboard
    eventService.emitReportCreated(created);

    return created;
  }

  async listReports(query: ReportQueryInput) {
    const { data, total } = await this.reportRepo.findMany(query);
    return {
      data,
      meta: {
        total,
        limit: query.limit,
        offset: query.offset,
        hasNext: query.offset + query.limit < total,
      },
    };
  }

  async getReport(id: string) {
    const report = await this.reportRepo.findById(id);
    if (!report) throw new NotFoundError('Report');
    return report;
  }

  async updateReportStatus(id: string, { status }: UpdateReportStatusInput) {
    const updated = await this.reportRepo.updateStatus(id, status);
    if (!updated) throw new NotFoundError('Report');

    // If report was approved/verified, push real-time event to all citizen feeds
    if (updated.status === 'VERIFIED') {
      eventService.emitReportVerified(updated);
    } else {
      eventService.broadcast('report:status_changed', {
        id: updated.id,
        status: updated.status,
      });
    }

    return updated;
  }

  async voteOnReport(id: string, { action }: VoteInput) {
    const report = await this.reportRepo.vote(id, action);
    if (!report) throw new NotFoundError('Report');

    // Broadcast updated vote counts in real-time
    eventService.emitReportVoted(report);

    return report;
  }
}
