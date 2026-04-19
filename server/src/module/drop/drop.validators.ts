import { z } from 'zod';

export const createDropSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  imageUrl: z.string().url('Must be a valid URL').optional(),
  totalStock: z.number().int().positive('Stock must be a positive integer'),
  dropStartsAt: z.string().datetime('Must be a valid ISO datetime string'),
});

export type CreateDropInput = z.infer<typeof createDropSchema>;
