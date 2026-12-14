import type { ErrorRequestHandler } from 'express';
import { AppError } from '../lib/errors.js';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    const invalidJson = new AppError(400, 'INVALID_JSON', 'Request body must be valid JSON');
    res.status(invalidJson.statusCode).json({
      error: {
        code: invalidJson.code,
        message: invalidJson.message,
        details: invalidJson.details,
      },
    });
    return;
  }

  const appError =
    error instanceof AppError
      ? error
      : new AppError(500, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred');

  if (!(error instanceof AppError)) {
    console.error('Unhandled request error:', error);
  }

  res.status(appError.statusCode).json({
    error: {
      code: appError.code,
      message: appError.message,
      details: appError.details,
    },
  });
};
