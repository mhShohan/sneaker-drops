import { config } from '@/config';
import { ApiResponse } from '@/lib/ApiResponse';
import AppError from '@/utils/errorHandler/AppError';
import { ErrorRequestHandler } from 'express';

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Internal Server Error!';
  const errors: Record<string, { path: string; message: string }> = {};

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if ((err as { code?: number }).code === 11000) {
    statusCode = 409;
    const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
    const field = keyPattern ? Object.keys(keyPattern)[0] : 'field';
    message = field === 'email' ? 'Email already registered' : 'Duplicate value';
  }

  ApiResponse.error(res, {
    statusCode,
    message,
    errors: Object.keys(errors).length ? errors : undefined,
    stack: config.NODE_ENV === 'development' ? err.stack : null,
  });
};

export default globalErrorHandler;
