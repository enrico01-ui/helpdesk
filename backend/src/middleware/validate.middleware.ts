import type { RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../lib/errors.js';

type ValidationSchemas = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

export const validateRequest =
  (schemas: ValidationSchemas): RequestHandler =>
  (req, res, next) => {
    const validated: {
      body?: unknown;
      query?: unknown;
      params?: unknown;
    } = {};

    for (const key of ['body', 'query', 'params'] as const) {
      const schema = schemas[key];
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(req[key]);
      if (!result.success) {
        return next(
          new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', {
            issues: result.error.issues.map(({ path, code, message }) => ({
              path,
              code,
              message,
            })),
          }),
        );
      }

      validated[key] = result.data;
    }

    res.locals.validated = validated;
    return next();
  };

export const getValidatedBody = <T>(response: Response): T =>
  response.locals.validated.body as T;