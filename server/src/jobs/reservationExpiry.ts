import { Worker } from 'bullmq';
import { redisConnection } from '../lib/redis';
import { getSocketIO } from '@/lib/socket';
import { prisma } from '@/lib/prisma';
import { logger } from '@/utils/logger';

/**
 * Bull worker that processes reservation expiry jobs.
 * When a reservation's 60-second window expires without purchase,
 * this worker restores the stock and notifies all clients.
 */
export function startReservationExpiryWorker() {
  const worker = new Worker(
    'reservation-expiry',
    async (job) => {
      const { reservationId, dropId } = job.data;
      logger.info(`[Expiry Worker] Processing expiry for reservation ${reservationId}`);

      // Check if the reservation is still active (might have been purchased or cancelled)
      const reservation = await prisma.reservation.findUnique({
        where: { id: reservationId },
      });

      if (!reservation || reservation.status !== 'ACTIVE') {
        logger.info(`[Expiry Worker] Reservation ${reservationId} already handled, skipping`);
        return;
      }

      // Expire the reservation and restore stock in a single transaction
      const updatedDrop = await prisma.$transaction(async (tx) => {
        await tx.reservation.update({
          where: { id: reservationId },
          data: { status: 'EXPIRED' },
        });

        const drop = await tx.drop.update({
          where: { id: dropId },
          data: {
            availableStock: { increment: 1 },
            status: 'ACTIVE', // Restore from SOLD_OUT if needed
          },
        });

        return drop;
      });

      // Notify all connected clients about the stock restoration
      getSocketIO().emit('stock:updated', {
        dropId,
        availableStock: updatedDrop.availableStock,
      });

      // Notify the specific user that their reservation expired
      getSocketIO().emit('reservation:expired', {
        dropId,
        reservationId,
        availableStock: updatedDrop.availableStock,
      });

      logger.info(
        `[Expiry Worker] Reservation ${reservationId} expired. Stock restored to ${updatedDrop.availableStock}`,
      );
    },
    { connection: redisConnection },
  );

  worker.on('failed', (job, err) => {
    logger.error(`[Expiry Worker] Job ${job?.id} failed: ${err.message}`);
  });

  logger.info('[Expiry Worker] Reservation expiry worker started');
  return worker;
}
