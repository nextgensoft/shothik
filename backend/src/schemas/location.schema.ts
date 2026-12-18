import { z } from 'zod';

export const DivisionIdSchema = z.object({
  divisionId: z.string().uuid('divisionId must be a UUID'),
});

export const DistrictIdSchema = z.object({
  districtId: z.string().uuid('districtId must be a UUID'),
});

export type DivisionIdInput = z.infer<typeof DivisionIdSchema>;
export type DistrictIdInput = z.infer<typeof DistrictIdSchema>;
