import { PrismaClient } from '../../../node_modules/.prisma/client/index.js';

const shared = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const prisma = shared.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') shared.prisma = prisma;
export * from '../../../node_modules/.prisma/client/index.js';
