import { ApiResponse } from '@/lib/ApiResponse';
import { RequestHandler } from 'express';
import httpStatus from 'http-status';

const requireRole = (...allowedRoles: string[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, {
        statusCode: httpStatus.UNAUTHORIZED,
        message: 'Authentication required',
      });
    }
    const role = req.user.role;

    if (!allowedRoles.includes(role)) {
      return ApiResponse.error(res, {
        statusCode: httpStatus.FORBIDDEN,
        message: 'You do not have permission to access this resource',
      });
    }
    next();
  };
};

export default requireRole;
