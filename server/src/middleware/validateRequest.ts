import { ApiResponse } from '@/lib/ApiResponse';
import zodErrorSanitize from '@/utils/errorHandler/zodErrorSanitize';
import { NextFunction, Request, Response } from 'express';
import { z, ZodType } from 'zod';

type ParseTarget = 'body' | 'query';

const validateRequest = <T extends ZodType>(schema: T, target: ParseTarget = 'body') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const source = target === 'query' ? req.query : req.body;
      const result = schema.safeParse(source);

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

      if (target === 'query') {
        (req as Request & { validatedQuery: z.infer<T> }).validatedQuery = result.data;
      } else {
        req.body = result.data;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validateRequest;
