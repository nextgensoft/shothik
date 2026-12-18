import { z } from 'zod';

// ─── Create Report ─────────────────────────────────────────────────────────────
export const CreateReportSchema = z.object({
  upazilaId: z.string().uuid('upazilaId must be a valid UUID'),
  departmentId: z.string().uuid('departmentId must be a valid UUID'),
  complaintTypeId: z.string().uuid('complaintTypeId must be a valid UUID'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must not exceed 2000 characters'),
  bribeAmount: z
    .coerce
    .number()
    .min(0, 'Bribe amount cannot be negative')
    .max(1000000000, 'Bribe amount exceeds upper limit')
    .optional()
    .nullable(),
  lossType: z
    .enum(['DIRECT_BRIBE', 'SPEED_MONEY', 'EXTORTION', 'UNOFFICIAL_FEE', 'HARASSMENT_COST'])
    .optional()
    .default('DIRECT_BRIBE'),
});

export type CreateReportInput = z.infer<typeof CreateReportSchema>;

// ─── Report Listing Query ──────────────────────────────────────────────────────
export const ReportQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  upazilaId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
  complaintTypeId: z.string().uuid().optional(),
  status: z
    .enum(['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'RESOLVED', 'REJECTED'])
    .optional(),
  districtId: z.string().uuid().optional(),
  divisionId: z.string().uuid().optional(),
  minBribeAmount: z.coerce.number().min(0).optional(),
  maxBribeAmount: z.coerce.number().min(0).optional(),
  hasBribeAmount: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
});

export type ReportQueryInput = z.infer<typeof ReportQuerySchema>;

// ─── Report ID Param ───────────────────────────────────────────────────────────
export const ReportIdParamSchema = z.object({
  id: z.string().uuid('Report id must be a valid UUID'),
});

export type ReportIdParamInput = z.infer<typeof ReportIdParamSchema>;

// ─── Update Report Status (Admin) ─────────────────────────────────────────────
export const UpdateReportStatusSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'RESOLVED', 'REJECTED'], {
    errorMap: () => ({ message: 'status must be PENDING, UNDER_REVIEW, VERIFIED, RESOLVED, or REJECTED' }),
  }),
});

export type UpdateReportStatusInput = z.infer<typeof UpdateReportStatusSchema>;

// ─── Vote ──────────────────────────────────────────────────────────────────────
export const VoteSchema = z.object({
  action: z.enum(['UPVOTE', 'DOWNVOTE'], {
    errorMap: () => ({ message: "action must be 'UPVOTE' or 'DOWNVOTE'" }),
  }),
});

export type VoteInput = z.infer<typeof VoteSchema>;
