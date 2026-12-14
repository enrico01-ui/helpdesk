import type { RequestHandler, Response } from 'express';
import { AppError } from '../../lib/errors.js';
import { getValidatedBody } from '../../middleware/validate.middleware.js';
import type { LoginDto, RegisterDto } from './auth.schema.js';
import { getCurrentUser, loginUser, registerUser } from './auth.service.js';

export const registerController: RequestHandler = async (_req, res: Response) => {
  const body = getValidatedBody<RegisterDto>(res);
  const user = await registerUser(body);
  res.status(201).json({ message: 'User registered successfully', user });
};

export const loginController: RequestHandler = async (_req, res: Response) => {
  const body = getValidatedBody<LoginDto>(res);
  const authentication = await loginUser(body);
  res.status(200).json({ message: 'Login successful', ...authentication });
};

export const meController: RequestHandler = async (req, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required');
  }

  const user = await getCurrentUser(req.user.id);
  res.status(200).json({ user });
};