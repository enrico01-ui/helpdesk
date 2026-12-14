import type { RequestHandler } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import { AppError } from '../lib/errors.js';

type UserRole = 'USER' | 'ADMIN';

type AuthTokenPayload = JwtPayload & {
  id: number;
  email: string;
  role: UserRole;
}

function isAuthTokenPayload(
  payload: string | JwtPayload,
): payload is AuthTokenPayload {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  return (
    typeof payload.id === 'number' &&
    Number.isSafeInteger(payload.id) &&
    payload.id > 0 &&
    typeof payload.email === 'string' &&
    (payload.role === 'USER' || payload.role === 'ADMIN')
  );
}

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const authorization = req.headers.authorization;
  const [scheme, token, ...extraParts] = authorization?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token || extraParts.length > 0) {
    return next(
      new AppError(401, 'AUTHENTICATION_REQUIRED', 'A valid bearer token is required'),
    );
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return next(new AppError(401, 'INVALID_TOKEN', 'The access token is invalid or expired'));
  }

  if (!isAuthTokenPayload(payload)) {
    return next(new AppError(401, 'INVALID_TOKEN', 'The access token is invalid'));
  }

  req.user = {
    id: payload.id,
    email: payload.email,
    role: payload.role,
  };
  return next();
};