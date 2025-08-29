import { Module } from '@nestjs/common';
import { RedisProbeController } from './redis-probe.controller';

@Module({
  controllers: [RedisProbeController],
})
export class RedisProbeModule {}
