import { Controller, Get, Query } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

let client: RedisClientType | null = null;

async function getClient(): Promise<RedisClientType> {
  if (client && client.isOpen) return client;

  client = createClient({
    url: process.env.REDIS_URL || undefined,
    socket: {
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
    },
    password: process.env.REDIS_PASSWORD || undefined,
    database: parseInt(process.env.REDIS_DB || '0', 10),
  });

  client.on('error', (e) => console.error('[ProbeRedis] error', e));
  await client.connect();               // <-- ensures it's open
  return client;                         // <-- non-null, connected
}

@Controller('_debug/redis')
export class RedisProbeController {
  @Get('set')
  async set(@Query('k') 
  k: string, 
  @Query('v') 
  v: string, 
  @Query('ttl') 
  ttl?: string
) {
    const c = await getClient();         // typed as RedisClientType
    if (ttl) {
      await c.set(`carehome:${k}`, v, { EX: parseInt(ttl, 10) });
    } else {
      await c.set(`carehome:${k}`, v);
    }
    return { ok: true, k, v, ttl: ttl ?? '(none)' };
  }

  @Get('get')
  async get(@Query('k') k: string) {
    const c = await getClient();
    const v = await c.get(`carehome:${k}`);
    return { k, v };
  }

  @Get('ttl')
  async ttl(@Query('k') k: string) {
    const c = await getClient();
    const t = await c.ttl(`carehome:${k}`);
    return { k, ttl: t };
  }
}
