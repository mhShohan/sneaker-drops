import { z } from 'zod';

export const createPurchaseSchema = z.object({
  reservationId: z.string().uuid('Invalid reservation ID'),
});

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
