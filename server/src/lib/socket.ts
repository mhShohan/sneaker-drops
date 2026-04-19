import { Server as SocketServer } from 'socket.io';
import type { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '@/config';
import { logger } from '@/utils/logger';

let io: SocketServer;

// Initialize Socket.io
export function initializeSocket(httpServer: HttpServer): SocketServer {
  io = new SocketServer(httpServer, {
    cors: {
      origin: config.CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
  });

  // Authenticate socket connections via JWT token in handshake
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, config.JWT_ACCESS_SECRET) as { id: string };
        socket.data.id = decoded.id;
      } catch {
        logger.warn(`[Socket] Invalid token for socket ${socket.id}`);
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(socket.data);
    logger.info(`[Socket] Client connected: ${socket.id} (user: ${socket.data.id || 'anonymous'})`);

    socket.on('disconnect', () => {
      logger.info(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

// Get the Socket.io instance — used by services to emit events
export function getSocketIO(): SocketServer {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initializeSocket() first.');
  }
  return io;
}
