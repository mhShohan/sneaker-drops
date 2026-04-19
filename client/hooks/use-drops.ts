'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiResponse, Drop, Reservation } from '@/lib/types';
import apiClient from '@/lib/api/client';

// Fetch all active drops with recent purchasers
export function useDrops() {
  return useQuery<Drop[]>({
    queryKey: ['drops'],
    queryFn: async (): Promise<Drop[]> => {
      const res = await apiClient.get<ApiResponse<Drop[]>>('/drops');
      return res.data.data || [];
    },
    refetchInterval: 30 * 1000,
  });
}

// Fetch current user's active reservations
export function useReservations() {
  return useQuery<Reservation[]>({
    queryKey: ['reservations'],
    queryFn: async (): Promise<Reservation[]> => {
      const res = await apiClient.get<ApiResponse<Reservation[]>>('/reservations');
      return res.data.data || [];
    },
  });
}

// Reserve an item — creates a 60-second hold
export function useReserve() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dropId: string) => {
      const res = await apiClient.post<ApiResponse<Reservation>>('/reservations', { dropId });
      return res.data.data || null;
    },
    onSuccess: () => {
      toast.success('Item reserved! You have 60 seconds to complete your purchase.');
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to reserve item';
      toast.error(message);
    },
  });
}

// Cancel an active reservation
export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reservationId: string) => {
      await apiClient.delete(`/reservations/${reservationId}`);
    },
    onSuccess: () => {
      toast.info('Reservation cancelled.');
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to cancel reservation';
      toast.error(message);
    },
  });
}

// Complete a purchase from an active reservation
export function usePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reservationId: string) => {
      const res = await apiClient.post<ApiResponse<any>>('/purchases', { reservationId });
      return res.data.data || null;
    },
    onSuccess: () => {
      toast.success('Purchase completed! 🎉');
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['drops'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to complete purchase';
      toast.error(message);
    },
  });
}
