import { prisma } from '@/lib/prisma';

class BaseServices {
  protected readonly prisma = prisma;
}

export default BaseServices;
