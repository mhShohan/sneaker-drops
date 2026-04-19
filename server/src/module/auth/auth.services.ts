import BaseServices from '@/Base/BaseServices';
import { AuthToken } from '@/utils/AuthToken';
import AppError from '@/utils/errorHandler/AppError';
import { PasswordUtil } from '@/utils/PasswordUtil';
import httpStatus from 'http-status';
import { ILoginInput, IRegisterInput } from './auth.validators';

export interface LoginResult {
  accessToken: string;
  user: Record<string, unknown>;
}

class AuthService extends BaseServices {
  async register(payload: IRegisterInput) {
    const existing = await this.prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) {
      throw new AppError(httpStatus.CONFLICT, 'Email already registered', 'Conflict');
    }

    const hashedPassword = await PasswordUtil.hash(payload.password);
    const user = await this.prisma.user.create({
      data: {
        email: payload.email,
        password: hashedPassword,
        username: payload.username,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }

  async login(input: ILoginInput): Promise<LoginResult> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });

    if (user) {
      const match = await PasswordUtil.compare(input.password, user.password);
      if (!match) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid email or password', 'Unauthorized');
      }

      const accessToken = AuthToken.generateAccess({
        id: user.id.toString(),
        email: user.email,
        role: user.role,
      });

      return {
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          createdAt: user.createdAt,
        },
      };
    }

    throw new AppError(httpStatus.UNAUTHORIZED, 'Invalid email or password', 'Unauthorized');
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
      },
    });
    if (!user) throw new AppError(404, 'User not found');
    return user;
  }
}

export const authService = new AuthService();
