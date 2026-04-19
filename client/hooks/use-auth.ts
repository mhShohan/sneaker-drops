'use client';

import { storeAccessToken } from '@/app/actions';
import { authApi } from '@/lib/api/auth';
import { LoginInput } from '@/lib/types';
import { useAuthStore } from '@/stores';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data),
    onSuccess: async (response) => {
      if (response.success && response.data) {
        setAuth(response.data.user, response.data.accessToken);
        await storeAccessToken(response.data.accessToken);
        queryClient.setQueryData(['user'], response.data.user);
      }
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  return () => {
    logout();
    queryClient.clear();
  };
}
