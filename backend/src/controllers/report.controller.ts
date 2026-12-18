import type { RequestHandler } from 'express';
import type { ReportService } from '../services/report.service.js';
import type {
  CreateReportInput,
  ReportQueryInput,
  VoteInput,
} from '../schemas/report.schema.js';

function ok<T>(data: T) {
  return { success: true as const, data };
}

export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  createReport: RequestHandler = async (req, res, next): Promise<void> => {
    try {
      const body = req.body as CreateReportInput;
      const report = await this.reportService.createReport(body);
      res.status(201).json(ok(report));
    } catch (err) { next(err); }
  };

  listReports: RequestHandler = async (req, res, next): Promise<void> => {
    try {
      const query = req.query as unknown as ReportQueryInput;
      const result = await this.reportService.listReports(query);
      res.status(200).json(ok({ items: result.data, meta: result.meta }));
    } catch (err) { next(err); }
  };

  getReport: RequestHandler = async (req, res, next): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const report = await this.reportService.getReport(id);
      res.status(200).json(ok(report));
    } catch (err) { next(err); }
  };

  updateReportStatus: RequestHandler = async (req, res, next): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const body = req.body as { status: any };
      const report = await this.reportService.updateReportStatus(id, body);
      res.status(200).json(ok(report));
    } catch (err) { next(err); }
  };

  voteOnReport: RequestHandler = async (req, res, next): Promise<void> => {
    try {
      const { id } = req.params as { id: string };
      const body = req.body as VoteInput;
      const report = await this.reportService.voteOnReport(id, body);
      res.status(200).json(ok(report));
    } catch (err) { next(err); }
  };
}
