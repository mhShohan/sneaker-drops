import AppError from '@/utils/errorHandler/AppError';
import BaseServices from '@/Base/BaseServices';
import { getSocketIO } from '@/lib/socket';
import { reservationExpiryQueue } from '@/lib/redis';
import type { CreatePurchaseInput } from './purchase.schema';

/**
 * Steps to Complete a purchase from an active reservation.
 * The stock was already decremented during reservation, so we just:
 * 1. Verify the reservation is ACTIVE and belongs to the user
 * 2. Mark reservation as COMPLETED
 * 3. Create a Purchase record with price snapshot
 * 4. Cancel the Bull expiry job
 * 5. Broadcast the purchase event for activity feed updates
 */
class PurchaseService extends BaseServices {
  async completePurchase(userId: string, input: CreatePurchaseInput) {
    const { reservationId } = input;

    const result = await this.prisma.$transaction(async (tx) => {
      // Find the reservation and its associated drop
      const reservation = await tx.reservation.findUnique({
        where: { id: reservationId },
        include: { drop: true },
      });

      if (!reservation) throw new AppError(404, 'Reservation not found');
      if (reservation.userId !== userId) throw new AppError(403, 'Not your reservation');
      if (reservation.status !== 'ACTIVE') {
        throw new AppError(400, 'Reservation is no longer active (expired or already purchased)');
      }

      // Check if reservation has expired
      if (new Date() > reservation.expiresAt) {
        throw new AppError(400, 'Reservation has expired');
      }

      // Mark reservation as completed
      await tx.reservation.update({
        where: { id: reservationId },
        data: { status: 'COMPLETED' },
      });

      // Create purchase record with price snapshot
      const purchase = await tx.purchase.create({
        data: {
          userId,
          dropId: reservation.dropId,
          reservationId,
          price: reservation.drop.price,
        },
      });

      return { purchase, drop: reservation.drop };
    });

    // Cancel the scheduled expiry job — purchase is complete
    await reservationExpiryQueue.remove(`expire-${reservationId}`);

    // Get the username for the activity feed
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { username: true },
    });

    // Broadcast purchase event for real-time activity feed update
    getSocketIO().emit('purchase:completed', {
      dropId: result.drop.id,
      username: user!.username,
      purchasedAt: result.purchase.createdAt,
    });

    return result.purchase;
  }
}

const purchaseService = new PurchaseService();
export default purchaseService;
