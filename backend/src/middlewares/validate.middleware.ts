import type { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../types/errors.js';

type ValidateTarget = 'body' | 'query' | 'params';

/**
 * Factory that returns an Express middleware validating a given request target
 * against the provided Zod schema. On success, it mutates the target with the
 * parsed/coerced values (so downstream handlers get typed data).
 */
export function validate<T>(
  schema: ZodSchema<T>,
  target: ValidateTarget = 'body',
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const zodError = result.error as ZodError;
      const errors = zodError.errors.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      next(new ValidationError(errors));
      return;
    }

    // Cast through unknown to satisfy strict exactOptionalPropertyTypes
    (req as unknown as Record<string, unknown>)[target] = result.data;
    next();
  };
}
