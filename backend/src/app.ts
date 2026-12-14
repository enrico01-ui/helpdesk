import express from 'express';
import authRouter from './modules/auth/auth.routes.js';
import { AppError } from './lib/errors.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(express.json());

app.use('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRouter);

app.use((_req, _res, next) => {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'The requested route was not found'));
});

app.use(errorHandler);