'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import { Drop, RecentPurchase } from '@/lib/types';

/**
 * Hook that connects to Socket.io and updates React Query cache
 * in real-time when stock changes or purchases are completed.
 * This ensures all open browser tabs see updates instantly.
 */
export function useSocket() {
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const connectedRef = useRef(false);

  useEffect(() => {
    if (!token || connectedRef.current) return;

    const socket = getSocket();
    connectedRef.current = true;

    // When stock changes (reservation, expiry, cancellation, purchase)
    socket.on('stock:updated', (data: { dropId: string; availableStock: number }) => {
      queryClient.setQueryData<Drop[]>(['drops'], (old) => {
        if (!old) return old;
        return old.map((drop) =>
          drop.id === data.dropId
            ? {
                ...drop,
                availableStock: data.availableStock,
                status: data.availableStock === 0 ? ('SOLD_OUT' as const) : ('ACTIVE' as const),
              }
            : drop,
        );
      });
    });

    // When someone completes a purchase — update activity feed
    socket.on(
      'purchase:completed',
      (data: { dropId: string; username: string; purchasedAt: string }) => {
        queryClient.setQueryData<Drop[]>(['drops'], (old) => {
          if (!old) return old;
          return old.map((drop) => {
            if (drop.id !== data.dropId) return drop;
            // Prepend the new purchaser and keep only top 3
            const newPurchase: RecentPurchase = {
              id: crypto.randomUUID(),
              username: data.username,
              purchasedAt: data.purchasedAt,
            };
            return {
              ...drop,
              recentPurchases: [newPurchase, ...drop.recentPurchases].slice(0, 3),
            };
          });
        });
      },
    );

    // When a reservation expires — notify the user and refresh their reservations
    socket.on(
      'reservation:expired',
      (data: { dropId: string; reservationId: string; availableStock: number }) => {
        toast.warning('Your reservation has expired. The item is back in stock.');
        queryClient.invalidateQueries({ queryKey: ['reservations'] });
      },
    );

    socket.on('connect', () => {
      console.log('[Socket] Connected');
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
    });

    return () => {
      socket.off('stock:updated');
      socket.off('purchase:completed');
      socket.off('reservation:expired');
      socket.off('connect');
      socket.off('disconnect');
      disconnectSocket();
      connectedRef.current = false;
    };
  }, [token, queryClient]);
}
