import { z } from 'zod';

export const createReservationSchema = z.object({
  dropId: z.string().uuid('Invalid drop ID'),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
