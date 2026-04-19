/// <reference path="./interfaces/index.d.ts" />
import { config } from '@/config';
import { logger } from '@/utils/logger';
import { Server, createServer } from 'http';
import app from './app';
import { initializeSocket } from './lib/socket';
import { startReservationExpiryWorker } from './jobs/reservationExpiry';

let server: Server = createServer(app);

async function main() {
  try {
    // Initialize Socket.io with the HTTP server
    initializeSocket(server);
    startReservationExpiryWorker();

    server = server.listen(config.PORT, () => {
      logger.info(`Server is listening on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error(`😈 Failed to start server, shutting down...`);
    process.exit(1);
  }
}

main();

process.on('unhandledRejection', (err) => {
  logger.error(`😈 unhandledRejection is detected, shutting down...`, err);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  }
  process.exit(1);
});

process.on('uncaughtException', () => {
  logger.error(`😈 uncaughtException is detected, shutting down...`);
  process.exit(1);
});
