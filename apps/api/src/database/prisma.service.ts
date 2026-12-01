/**
 * Prisma database service wrapping PrismaClient lifecycle hooks.
 * TODO: Add PostGIS raw query helpers and slow-query logging in Phase 2.
 */
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit(): Promise<void> {
    if (process.env.DATABASE_URL) {
      await this.$connect().catch((error: unknown) => {
        console.warn('Database connection deferred (PostgreSQL not reachable yet):', error);
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}

