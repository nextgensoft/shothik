import type { Request, Response, NextFunction } from 'express';
import type { FeedbackService } from '../services/feedback.service.js';
import type { FeedbackStatus } from '@prisma/client';

export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}

  submitFeedback = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const feedback = await this.service.submitFeedback(req.body);
      res.status(201).json({
        success: true,
        data: feedback,
        message: 'Feedback submitted successfully and will be visible upon moderation approval.',
      });
    } catch (err) {
      next(err);
    }
  };

  listApprovedFeedback = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? Math.min(100, Math.max(1, Number(req.query.limit))) : 50;
      const feedbacks = await this.service.getApprovedFeedbacks(limit);
      res.status(200).json({
        success: true,
        data: feedbacks,
      });
    } catch (err) {
      next(err);
    }
  };

  listAllFeedbackForAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = req.query.status as FeedbackStatus | undefined;
      const feedbacks = await this.service.getAllFeedbacksForAdmin(status);
      res.status(200).json({
        success: true,
        data: feedbacks,
      });
    } catch (err) {
      next(err);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const { status } = req.body;
      const updated = await this.service.updateFeedbackStatus(id, status as FeedbackStatus);
      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };
}
