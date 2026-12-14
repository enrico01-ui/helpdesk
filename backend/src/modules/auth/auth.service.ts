import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { db } from '../../lib/prisma.js';
import type { LoginDto, RegisterDto } from './auth.schema.js';

const bcryptRounds = 12;
const tokenLifetimeSeconds = 15 * 60;

function isUserEmailConflict(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const databaseError = error as { sqlState?: unknown; constraint?: unknown };
  return (
    databaseError.sqlState === '23505' &&
    databaseError.constraint === 'User_email_key'
  );
}

export async function registerUser(data: RegisterDto) {
  const existingUser = await db.orm.public.User.select('id')
    .where({ email: data.email })
    .first();

  if (existingUser) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, bcryptRounds);

  try {
    return await db.orm.public.User
      .select('id', 'email', 'username', 'name', 'role', 'createdAt')
      .create({ email: data.email, passwordHash });
  } catch (error) {
    if (isUserEmailConflict(error)) {
      throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
    }
    throw error;
  }
}

export async function loginUser(data: LoginDto) {
  const user = await db.orm.public.User
    .select('id', 'email', 'passwordHash', 'role')
    .where({ email: data.email })
    .first();

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { algorithm: 'HS256', expiresIn: tokenLifetimeSeconds },
  );

  return { token, tokenType: 'Bearer', expiresIn: tokenLifetimeSeconds };
}

export async function getCurrentUser(id: number) {
  const user = await db.orm.public.User
    .select('id', 'email', 'username', 'name', 'role', 'createdAt')
    .where({ id })
    .first();

  if (!user) {
    throw new AppError(401, 'AUTHENTICATED_USER_NOT_FOUND', 'The authenticated account no longer exists');
  }

  return user;
}