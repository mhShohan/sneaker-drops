import BaseServices from '@/Base/BaseServices';
import AppError from '@/utils/errorHandler/AppError';
import type { CreateDropInput } from './drop.validators';

class DropService extends BaseServices {
  async createDrop(input: CreateDropInput) {
    const drop = await this.prisma.drop.create({
      data: {
        name: input.name,
        description: input.description,
        price: input.price,
        imageUrl: input.imageUrl,
        totalStock: input.totalStock,
        availableStock: input.totalStock,
        status: new Date(input.dropStartsAt) <= new Date() ? 'ACTIVE' : 'UPCOMING',
        dropStartsAt: new Date(input.dropStartsAt),
      },
    });

    return drop;
  }

  async listDrops() {
    const drops = await this.prisma.drop.findMany({
      where: {
        status: { in: ['ACTIVE', 'SOLD_OUT'] },
      },
      orderBy: { dropStartsAt: 'desc' },
      include: {
        purchases: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            user: {
              select: { username: true },
            },
          },
        },
      },
    });

    // Transform the response to flatten purchase user data
    return drops.map((drop) => ({
      ...drop,
      recentPurchases: drop.purchases.map((p) => ({
        id: p.id,
        username: p.user.username,
        purchasedAt: p.createdAt,
      })),
      purchases: undefined,
    }));
  }

  async getDropById(dropId: string) {
    const drop = await this.prisma.drop.findUnique({ where: { id: dropId } });

    if (!drop) throw new AppError(404, 'Drop not found');

    return drop;
  }
}

const dropService = new DropService();
export default dropService;
