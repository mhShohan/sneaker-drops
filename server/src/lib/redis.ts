import { config } from '@/config';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

// SRedis connection for BullMQ
export const redisConnection = new IORedis(config.REDIS_URL, {
  maxRetriesPerRequest: null, // Required by BullMQ
});

// Queue for scheduling reservation expiry jobs
export const reservationExpiryQueue = new Queue('reservation-expiry', {
  connection: redisConnection,
});

export { Worker };
