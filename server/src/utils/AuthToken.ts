import { config } from '@/config';
import jwt, { SignOptions } from 'jsonwebtoken';

import AppError from './errorHandler/AppError';

export interface AccessTokenPayload {
  id: string;
  email: string;
  role: string;
}

export class AuthToken {
  /**
   * Generates an access JWT with the given payload.
   */
  static generateAccess(payload: AccessTokenPayload): string {
    return jwt.sign(payload, config.JWT_ACCESS_SECRET!, {
      expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    });
  }

  /**
   * Verifies the access JWT token.
   */
  static verifyAccess(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, config.JWT_ACCESS_SECRET!) as AccessTokenPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired token', 'Unauthorized');
    }
  }
}
