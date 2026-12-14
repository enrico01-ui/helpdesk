import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';

type UserRole = 'USER' | 'ADMIN';

export const requireRole =
  (...allowedRoles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required'),
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, 'FORBIDDEN', 'You do not have permission to access this resource'),
      );
    }

    return next();
  };
