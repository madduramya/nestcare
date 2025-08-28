// src/_debug/debug-cache.controller.ts
import { Controller, Get, Query, Inject } from '@nestjs/common';
import type { Cache } from 'cache-manager';

@Controller('_debug/cache')
export class DebugCacheController {
  constructor(@Inject('CACHE_MANAGER') private cache: Cache) {}

  @Get('set')
  async set(@Query('k') k: string, @Query('v') v: string, @Query('ttl') ttl?: string) {
    await this.cache.set(
  k,
  v,
  ttl ? parseInt(ttl, 10) * 1000 : undefined
);

    return { ok: true, k, v, ttl: ttl ?? '(default)' };
  }

  @Get('get')
  async get(@Query('k') k: string) {
    const v = await this.cache.get(k);
    return { k, v };
  }
}
