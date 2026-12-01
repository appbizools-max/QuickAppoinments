/**
 * Redis service using REDIS_URL via ioredis, with an in-memory TTL fallback
 * for local development when REDIS_URL is not configured.
 */
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis | null = null;
  private readonly memoryStore = new Map<string, MemoryEntry>();

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const redisUrl = this.configService.get<string>('REDIS_URL');
    const nodeEnv = this.configService.get<string>('NODE_ENV');

    if (!redisUrl) {
      if (nodeEnv === 'production') {
        throw new Error('REDIS_URL is required in production');
      }
      console.warn('REDIS_URL not set; using in-memory store for local development.');
      return;
    }

    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
    });

    try {
      await client.connect();
      this.client = client;
    } catch (error) {
      await client.quit().catch(() => undefined);
      if (nodeEnv === 'production') {
        throw error;
      }
      console.warn('Redis unreachable; falling back to in-memory store in development.');
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.client) {
      return this.client.get(key);
    }
    const entry = this.memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      this.memoryStore.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.client) {
      if (ttlSeconds && ttlSeconds > 0) {
        await this.client.set(key, value, 'EX', ttlSeconds);
      } else {
        await this.client.set(key, value);
      }
      return;
    }
    this.memoryStore.set(key, {
      value,
      expiresAt: ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async del(key: string): Promise<void> {
    if (this.client) {
      await this.client.del(key);
      return;
    }
    this.memoryStore.delete(key);
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    if (this.client) {
      const count = await this.client.incr(key);
      if (count === 1) {
        await this.client.expire(key, ttlSeconds);
      }
      return count;
    }
    const current = await this.get(key);
    const next = (current ? Number(current) : 0) + 1;
    const existing = this.memoryStore.get(key);
    const expiresAt = existing?.expiresAt ?? Date.now() + ttlSeconds * 1000;
    this.memoryStore.set(key, { value: String(next), expiresAt });
    return next;
  }
}

