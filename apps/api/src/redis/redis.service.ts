import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(configService: ConfigService) {
    this.client = new Redis({
      host: configService.getOrThrow<string>('REDIS_HOST'),
      port: Number(configService.getOrThrow<string>('REDIS_PORT') ?? 6379),
      password: configService.getOrThrow<string>('REDIS_PASSWORD'),
      db: Number(configService.getOrThrow<string>('REDIS_DB') ?? 0),
      lazyConnect: false,
      maxRetriesPerRequest: 3
    });

    this.client.on('error', (err) => this.logger.error('Redis error', err));
  }

  onModuleInit() {
    this.logger.log('Redis connected');
  }

  onModuleDestroy() {
    this.client.disconnect();
  }

  instance(): Redis {
    return this.client;
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  }

  async set(key: string, value: unknown, ttlSec?: number) {
    const str = JSON.stringify(value);
    if (ttlSec && ttlSec > 0) await this.client.set(key, str, 'EX', ttlSec);
    else await this.client.set(key, str);
  }

  async del(...keys: string[]): Promise<number> {
    return this.client.del(...keys);
  }

  async delByPrefix(prefix: string): Promise<number> {
    const stream = this.client.scanStream({ match: `${prefix}*`, count: 100 });
    let deleted = 0;
    for await (const keys of stream) {
      if (keys.length) deleted += await this.client.del(...keys);
    }

    return deleted;
  }

  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }
}
