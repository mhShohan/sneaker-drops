import { z } from 'zod';

const passwordMinLength = 6;

export const registerSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email').toLowerCase().trim(),
  password: z
    .string()
    .min(passwordMinLength, `Password must be at least ${passwordMinLength} characters`),
  username: z.string().trim(),
});

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export type IRegisterInput = z.infer<typeof registerSchema>;
export type ILoginInput = z.infer<typeof loginSchema>;
