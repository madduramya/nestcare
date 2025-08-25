// src/nlu/nlu.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { ServiceProviderNLU } from './nlu.service';

@Controller('nlu')
export class NluController {
  constructor(private readonly nlu: ServiceProviderNLU) {}

  @Get('status')
  status() {
    const intents = this.nlu['intents'] ?? [];
    return {
      intents: intents.map(i => ({
        name: i.name,
        priority: i.priority,
        patterns: i.patterns?.length ?? 0,
        responses: i.responses?.length ?? 0,
      })),
      totalIntents: intents.length,
    };
  }

  @Get('reload')
  async reload() {
    await this.nlu.loadCache();
    return { ok: true };
  }

  @Get('test')
  test(@Query('q') q: string) {
  const m = this.nlu.match(q ?? '');
  if (!m) return { matched: false };
  return {
    matched: true,
    intent: m.intent.name,
    captures: m.captures ?? {},
    patterns: m.intent.patterns?.map(p => ({ type: p.type, text: p.text })),
  };
}
}
