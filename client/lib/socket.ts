import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/authStore';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

let socket: Socket | null = null;

// Get or create a Socket.io client singleton
// Passes JWT token in handshake auth for server-side identification
export function getSocket(): Socket {
  if (!socket) {
    const token = useAuthStore.getState().token;
    console.log({ socketToken: token });
    socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socket;
}

// Disconnect and clear the socket singleton (e.g., on logout)
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
