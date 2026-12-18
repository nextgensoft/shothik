import { z } from 'zod';

export const CreateFeedbackSchema = z.object({
  name: z.string().trim().max(100, 'Name cannot exceed 100 characters').optional().nullable(),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(3000, 'Message cannot exceed 3000 characters'),
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5').default(5),
  category: z.enum(['SUGGESTION', 'BUG', 'EXPERIENCE', 'GENERAL', 'PRAISE']).default('GENERAL'),
});

export type CreateFeedbackInput = z.infer<typeof CreateFeedbackSchema>;

export const UpdateFeedbackStatusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
});

export type UpdateFeedbackStatusInput = z.infer<typeof UpdateFeedbackStatusSchema>;
