import { z } from 'zod';

export const DirectoryQuerySchema = z.object({
  upazilaId: z.string().uuid('upazilaId must be a UUID').optional(),
  departmentId: z.string().uuid('departmentId must be a UUID').optional(),
});

export type DirectoryQueryInput = z.infer<typeof DirectoryQuerySchema>;

export const DirectoryEntryIdParamSchema = z.object({
  id: z.string().uuid('Directory entry id must be a UUID'),
});

export type DirectoryEntryIdParamInput = z.infer<typeof DirectoryEntryIdParamSchema>;

export const SuggestEditSchema = z
  .object({
    suggestedName: z.string().trim().min(2).max(200).optional(),
    suggestedTitle: z.string().trim().min(2).max(200).optional(),
    suggestedPhone: z
      .string()
      .trim()
      .regex(/^[\d\s+\-()]{7,30}$/, 'Invalid phone number format')
      .optional(),
    suggestedMobile: z
      .string()
      .trim()
      .regex(/^[\d\s+\-()]{7,30}$/, 'Invalid mobile number format')
      .optional(),
    suggestedEmail: z.string().trim().email('Invalid email address format').optional(),
    suggestedOffice: z.string().trim().min(2).max(255).optional(),
    suggestedRoomNo: z.string().trim().max(50).optional(),
    suggestedAddress: z.string().trim().min(5).max(500).optional(),
    reason: z
      .string()
      .trim()
      .min(5, 'Please provide a reason of at least 5 characters')
      .max(500)
      .optional(),
  })
  .refine(
    (data) =>
      data.suggestedName ??
      data.suggestedTitle ??
      data.suggestedPhone ??
      data.suggestedMobile ??
      data.suggestedEmail ??
      data.suggestedOffice ??
      data.suggestedRoomNo ??
      data.suggestedAddress,
    {
      message:
        'At least one field must be provided for the suggestion',
    },
  );

export type SuggestEditInput = z.infer<typeof SuggestEditSchema>;
