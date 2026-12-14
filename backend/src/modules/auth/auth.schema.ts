import { z } from 'zod';

const credentialsSchema = {
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
};
const passwordSchema = (minimumLength: number) =>
  z
    .string()
    .min(minimumLength)
    .max(72)
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
      message: 'Password must be at most 72 UTF-8 bytes',
    });

export const registerSchema = z.object({
  ...credentialsSchema,
  password: passwordSchema(8),
});

export const loginSchema = z.object({
  ...credentialsSchema,
  password: passwordSchema(1),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;