// src/_debug/debug-cache.module.ts
import { Module } from '@nestjs/common';
import { DebugCacheController } from './debug-cache.controller';

@Module({ controllers: [DebugCacheController] })
export class DebugCacheModule {}
