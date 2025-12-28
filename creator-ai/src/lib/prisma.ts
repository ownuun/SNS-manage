/**
 * Prisma Client Singleton
 *
 * This file ensures a single Prisma Client instance is used throughout the app.
 * In development, hot reloading can create multiple instances, so we use globalThis
 * to store the client across reloads.
 *
 * @see https://www.prisma.io/docs/guides/other/troubleshooting-orm/help-articles/nextjs-prisma-client-dev-practices
 */

import { PrismaClient } from '@prisma/client';

// Extend globalThis to include our Prisma instance
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Prisma Client Instance
 *
 * Usage:
 * ```typescript
 * import { prisma } from '@/lib/prisma';
 *
 * const users = await prisma.user.findMany();
 * ```
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

// In development, store the Prisma instance in globalThis to prevent hot reload issues
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Helper function to disconnect Prisma Client
 * Useful for testing or manual cleanup
 */
export async function disconnectPrisma() {
  await prisma.$disconnect();
}
