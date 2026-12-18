import { z } from 'zod';

export const DepartmentIdParamSchema = z.object({
  id: z.string().uuid('Department id must be a UUID'),
});

export type DepartmentIdParamInput = z.infer<typeof DepartmentIdParamSchema>;
