import { AuthToken } from '@/utils/AuthToken';
import AppError from '@/utils/errorHandler/AppError';
import { RequestHandler } from 'express';
import httpStatus from 'http-status';

const verifyAuth: RequestHandler = async (req, _res, next) => {
  const bearerToken = req.headers.authorization;

  if (!bearerToken) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Unauthorized! Please login.', 'Unauthorized');
  }

  const token = bearerToken.split(' ')[1];
  if (!token) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Unauthorized! Please login.', 'Unauthorized');
  }

  try {
    req.user = AuthToken.verifyAccess(token);
    next();
  } catch {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Unauthorized! Please login.', 'Unauthorized');
  }
};

export default verifyAuth;
