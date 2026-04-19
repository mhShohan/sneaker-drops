'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ReservationTimer } from './reservation-timer';
import { ActivityFeed } from './activity-feed';
import { useReserve, usePurchase, useCancelReservation } from '@/hooks/use-drops';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import { Drop, Reservation } from '@/lib/types';

interface DropCardProps {
  drop: Drop;
  reservation?: Reservation;
}

/**
 * Product card for a sneaker drop. Shows:
 * - Name, price, live stock count (badge)
 * - Reserve / Complete Purchase / Purchased button states
 * - 60-second countdown timer when reserved
 * - Top 3 recent purchasers activity feed
 */
export function DropCard({ drop, reservation }: DropCardProps) {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();

  const reserveMutation = useReserve();
  const purchaseMutation = usePurchase();
  const cancelMutation = useCancelReservation();

  const hasActiveReservation = reservation?.status === 'ACTIVE';
  const isOutOfStock = drop.availableStock === 0 && !hasActiveReservation;

  // Stock badge color based on availability
  const stockBadgeVariant =
    drop.availableStock === 0
      ? ('destructive' as const)
      : drop.availableStock <= 5
        ? ('secondary' as const)
        : ('default' as const);

  const handleReserve = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    reserveMutation.mutate(drop.id);
  };

  const handlePurchase = () => {
    if (!reservation) return;
    purchaseMutation.mutate(reservation.id);
  };

  const handleCancel = () => {
    if (!reservation) return;
    cancelMutation.mutate(reservation.id);
  };

  return (
    <Card className='flex flex-col rounded-xl shadow-2xl'>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between'>
          <CardTitle className='text-lg leading-tight'>{drop.name}</CardTitle>
          <Badge variant={stockBadgeVariant} className='ml-2 shrink-0 rounded-full'>
            {drop.availableStock} / {drop.totalStock} left
          </Badge>
        </div>
        {drop.description && (
          <p className='text-sm text-muted-foreground mt-1'>{drop.description}</p>
        )}
        <p className='text-2xl font-bold mt-2'>${Number(drop.price).toFixed(2)}</p>
      </CardHeader>

      <CardContent className='flex-1 pb-3'>
        {/* Reservation timer */}
        {hasActiveReservation && reservation && (
          <div className='bg-muted rounded-lg p-3 mb-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm font-medium'>Reserved — time remaining:</span>
              <ReservationTimer expiresAt={reservation.expiresAt} />
            </div>
          </div>
        )}

        <Separator className='my-3' />

        {/* Activity feed — top 3 recent purchasers */}
        <ActivityFeed purchases={drop.recentPurchases} />
      </CardContent>

      <CardFooter className='pt-0 gap-2'>
        {hasActiveReservation ? (
          <>
            <Button
              className='flex-1 rounded-full'
              onClick={handlePurchase}
              disabled={purchaseMutation.isPending}
            >
              {purchaseMutation.isPending ? 'Processing...' : 'Complete Purchase'}
            </Button>
            <Button
              variant='outline'
              className='rounded-full'
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? 'Cancelling...' : 'Cancel'}
            </Button>
          </>
        ) : (
          <Button
            className='w-full rounded-full'
            onClick={handleReserve}
            disabled={isOutOfStock || reserveMutation.isPending}
            variant={isOutOfStock ? 'secondary' : 'default'}
          >
            {reserveMutation.isPending ? 'Reserving...' : isOutOfStock ? 'Out of Stock' : 'Reserve'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
