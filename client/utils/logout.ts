import { clearAccessToken } from '@/app/actions';
import { disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/stores';

export async function logout() {
  await clearAccessToken();
  useAuthStore.getState().logout();
  disconnectSocket();
}
