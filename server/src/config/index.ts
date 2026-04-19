import dotenv from 'dotenv';
import path from 'path';
import env from './env';

dotenv.config({ path: path.join((process.cwd(), '.env')) });

export const config = {
  NODE_ENV: env('NODE_ENV', 'development'),
  PORT: parseInt(env('PORT', '4000'), 10),
  JWT_ACCESS_SECRET: env('JWT_ACCESS_SECRET', 'your-secret-key'),
  JWT_EXPIRES_IN: env('JWT_EXPIRES_IN', '2h'),
  LOG_LEVEL: env('LOG_LEVEL', 'info'),
  CORS_ORIGIN: env('CORS_ORIGIN', '*'),
  REDIS_URL: env('REDIS_URL', 'redis://localhost:6379'),
  RESERVATION_TTL_MS: parseInt(env('RESERVATION_TTL_MS', '60000'), 10),
};

export { default as env } from './env';
