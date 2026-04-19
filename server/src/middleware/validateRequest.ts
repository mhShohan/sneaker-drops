import { ApiResponse } from '@/lib/ApiResponse';
import zodErrorSanitize from '@/utils/errorHandler/zodErrorSanitize';
import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';

const validateRequest = <T extends ZodType>(schema: T) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.body);

      if (!result.success) {
        const raw = zodErrorSanitize(result.error);
        const errors = Object.fromEntries(
          Object.entries(raw).map(([path, message]) => [path, { path, message }]),
        );

        return ApiResponse.error(res, {
          statusCode: 400,
          message: 'Validation failed',
          errors,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validateRequest;
