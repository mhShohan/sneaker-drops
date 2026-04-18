import type { AccessTokenPayload } from '@/utils/AuthToken';

declare global {
  namespace Express {
    interface Request {
      user: AccessTokenPayload;
      validatedQuery?: unknown;
    }
  }
}
