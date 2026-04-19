'use client';

import { DropCard } from '@/components/drop-card';
import { Navbar } from '@/components/navbar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { useDrops, useReservations } from '@/hooks/use-drops';
import { useSocket } from '@/hooks/use-socket';
import { useAuthStore } from '@/stores/authStore';

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token);
  useSocket();

  const { data: drops, isLoading: isDropsLoading, error: dropsError } = useDrops();
  const { data: reservations } = useReservations();

  const reservationMap = new Map(
    reservations?.filter((r) => r.status === 'ACTIVE').map((r) => [r.dropId, r]) || [],
  );

  if (!token) return null;

  return (
    <div className='min-h-screen bg-background'>
      <Navbar />

      <ScrollArea className='h-[calc(100vh-70px)]'>
        <div className='max-w-6xl mx-auto pb-6'>
          <div className='my-4'>
            <h1 className='text-3xl font-bold tracking-tight'>Active Drops</h1>
            <p className='text-muted-foreground mt-1'>
              Reserve and purchase limited edition sneakers. Stock updates in real-time.
            </p>
          </div>

          {isDropsLoading && (
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className='h-72 rounded-xl' />
              ))}
            </div>
          )}

          {dropsError && (
            <div className='text-center py-12'>
              <p className='text-destructive text-lg'>Failed to load drops. Please try again.</p>
            </div>
          )}

          {drops && drops.length === 0 && (
            <div className='text-center py-12'>
              <p className='text-muted-foreground text-lg'>
                No active drops right now. Check back soon!
              </p>
            </div>
          )}

          {drops && drops.length > 0 && (
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
              {drops.map((drop) => (
                <DropCard key={drop.id} drop={drop} reservation={reservationMap.get(drop.id)} />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
