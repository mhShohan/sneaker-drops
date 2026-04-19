import { PrismaClient, UserRole } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  await prisma.purchase.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.drop.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('pass1234', salt);

  console.log('Delete all data from tables');

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@example.com',
        username: 'admin',
        password: hashedPassword,
        role: UserRole.ADMIN,
      },
    }),
    prisma.user.create({
      data: {
        email: 'user1@example.com',
        username: 'user1',
        password: hashedPassword,
      },
    }),
    prisma.user.create({
      data: {
        email: 'user3@example.com',
        username: 'user3',
        password: hashedPassword,
      },
    }),
    prisma.user.create({
      data: {
        email: 'user2@example.com',
        username: 'user2',
        password: hashedPassword,
      },
    }),
  ]);

  console.log(`Created ${users.length} users`);

  // Create sample drops
  const drops = await Promise.all([
    prisma.drop.create({
      data: {
        name: 'Air Jordan 1 Retro High OG',
        description: 'The iconic silhouette returns with premium materials and classic colorway.',
        price: 170.0,
        totalStock: 50,
        availableStock: 50,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
    prisma.drop.create({
      data: {
        name: 'Nike Dunk Low Panda',
        description: 'Clean black and white colorway. The most sought-after Dunk.',
        price: 110.0,
        totalStock: 30,
        availableStock: 30,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
    prisma.drop.create({
      data: {
        name: 'Yeezy Boost 350 V2 Onyx',
        description: 'Adidas x Kanye. Triple black Primeknit upper with Boost cushioning.',
        price: 230.0,
        totalStock: 20,
        availableStock: 20,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
    prisma.drop.create({
      data: {
        name: 'New Balance 550 White Green',
        description: 'Retro basketball silhouette. Clean leather upper.',
        price: 120.0,
        totalStock: 100,
        availableStock: 100,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
    prisma.drop.create({
      data: {
        name: 'Nike SB Dunk Low Travis Scott',
        description: 'Limited collaboration. Backward swoosh and plaid lining.',
        price: 150.0,
        totalStock: 5,
        availableStock: 5,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
    prisma.drop.create({
      data: {
        name: "Air Force 1 '07 Low White",
        description: 'The classic. Timeless design since 1982.',
        price: 90.0,
        totalStock: 200,
        availableStock: 200,
        status: 'ACTIVE',
        dropStartsAt: new Date(),
      },
    }),
  ]);

  console.log(`Created ${drops.length} drops`);
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
