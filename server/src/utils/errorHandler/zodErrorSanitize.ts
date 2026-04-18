import { ZodError } from 'zod';

const zodErrorSanitize = (err: ZodError): Record<string, string> => {
  return err.issues.reduce<Record<string, string>>((acc, cur) => {
    const path = (cur.path[cur.path.length - 1] ?? 'field') as string;
    acc[path] = cur.message;
    return acc;
  }, {});
};

export default zodErrorSanitize;
