import BaseServices from '@/Base/BaseServices';
import { config } from '@/config';
import { getSocketIO } from '@/lib/socket';
import AppError from '@/utils/errorHandler/AppError';
import { reservationExpiryQueue } from '../../lib/redis';
import type { CreateReservationInput } from './reservation.schema';

class ReservationService extends BaseServices {
  async createReservation(userId: string, input: CreateReservationInput) {
    const { dropId } = input;

    // Check if user already has an active reservation for this drop
    const existingReservation = await this.prisma.reservation.findFirst({
      where: { userId, dropId, status: 'ACTIVE' },
    });
    if (existingReservation) {
      throw new AppError(409, 'You already have an active reservation for this drop');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      // Lock the drop row — other concurrent transactions will wait here
      const drops = await tx.$queryRaw<
        Array<{ id: string; availableStock: number; status: string }>
      >`SELECT id, "availableStock", status FROM "Drop" WHERE id = ${dropId} FOR UPDATE`;

      const drop = drops[0];
      if (!drop) throw new AppError(404, 'Drop not found');
      if (drop.status !== 'ACTIVE') throw new AppError(400, 'This drop is not currently active');
      if (drop.availableStock <= 0) throw new AppError(409, 'Out of stock — no units available');

      // Decrement available stock atomically
      const newStock = drop.availableStock - 1;
      await tx.drop.update({
        where: { id: dropId },
        data: {
          availableStock: newStock,
          status: newStock === 0 ? 'SOLD_OUT' : 'ACTIVE',
        },
      });

      // Create the reservation with expiry window
      const expiresAt = new Date(Date.now() + config.RESERVATION_TTL_MS);
      const reservation = await tx.reservation.create({
        data: { userId, dropId, status: 'ACTIVE', expiresAt },
      });

      return { reservation, availableStock: newStock };
    });

    // Schedule a Bull job to expire this reservation
    await reservationExpiryQueue.add(
      'expire',
      { reservationId: result.reservation.id, dropId },
      {
        delay: config.RESERVATION_TTL_MS,
        jobId: `expire-${result.reservation.id}`,
      },
    );

    // Broadcast stock update to all connected clients
    getSocketIO().emit('stock:updated', {
      dropId,
      availableStock: result.availableStock,
    });

    return result.reservation;
  }

  async cancelReservation(userId: string, reservationId: string) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id: reservationId },
    });

    if (!reservation) throw new AppError(404, 'Reservation not found');
    if (reservation.userId !== userId) throw new AppError(403, 'Not your reservation');
    if (reservation.status !== 'ACTIVE') throw new AppError(400, 'Reservation is not active');

    // Restore stock and expire reservation in a transaction
    const updatedDrop = await this.prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: reservationId },
        data: { status: 'EXPIRED' },
      });

      const drop = await tx.drop.update({
        where: { id: reservation.dropId },
        data: {
          availableStock: { increment: 1 },
          status: 'ACTIVE', // If it was SOLD_OUT, it's now available again
        },
      });

      return drop;
    });

    // Cancel the scheduled expiry job since we're handling it now
    await reservationExpiryQueue.remove(`expire-${reservationId}`);

    // Broadcast stock restoration to all clients
    getSocketIO().emit('stock:updated', {
      dropId: reservation.dropId,
      availableStock: updatedDrop.availableStock,
    });

    return { message: 'Reservation cancelled' };
  }

  async getUserReservations(userId: string) {
    return this.prisma.reservation.findMany({
      where: { userId, status: 'ACTIVE' },
      include: { drop: { select: { name: true } } },
    });
  }
}

const reservationService = new ReservationService();
export default reservationService;
