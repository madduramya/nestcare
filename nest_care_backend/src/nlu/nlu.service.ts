// src/nlu/nlu.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as lunr from 'lunr';
import { NluIntent } from '../nlu/entities/intent.entity';
import { NluPattern } from '../nlu/entities/pattern.entity';


type Match = { intent: NluIntent; captures?: Record<string, string> };

@Injectable()
export class ServiceProviderNLU implements OnModuleInit {
  private readonly logger = new Logger(ServiceProviderNLU.name);
  private intents: NluIntent[] = [];
  private index: lunr.Index;
  private patternMap = new Map<string, { intent: NluIntent; text: string }>();

  constructor(
    @InjectRepository(NluIntent) private intentRepo: Repository<NluIntent>,
    @InjectRepository(NluPattern) private patternRepo: Repository<NluPattern>,
  ) {}

  async onModuleInit() {
    await this.loadCache();
  }

  // async getResponse(message: string): Promise<string> {
  //   // your intent detection + provider search logic
  //   return `I heard you say: "${message}"`;
  // }

  async getResponse(message: string): Promise<string> {
    return `I heard you say: "${message}"`;
  }


  async loadCache() {
  this.intents = await this.intentRepo.find({ relations: ['patterns', 'responses'] });

  // Pass intents into lunr builder via closure/global
  const intents = this.intents;

  this.index = lunr(function () {
    this.ref('id');
    this.field('text');

    for (const intent of intents) {
      for (const pat of intent.patterns ?? []) {
        this.add({ id: pat.id, text: pat.text });
      }
    }
  });

  this.patternMap.clear();
  for (const intent of this.intents) {
    for (const pat of intent.patterns ?? []) {
      this.patternMap.set(pat.id, { intent, text: pat.text });
    }
  }

  this.logger.log(`Loaded ${this.intents.length} intents with Lucene index`);
}

  match(text: string): Match | null {
    const input = text.trim();
    const byPriority = [...this.intents].sort((a, b) => b.priority - a.priority);

    // 1. Try strict rules first
    for (const intent of byPriority) {
      for (const pat of intent.patterns ?? []) {
        if (pat.type === 'regex') {
          const re = new RegExp(pat.text, 'i');
          const m = input.match(re);
          if (m) return { intent, captures: (m.groups ?? {}) as Record<string, string> };
        } else if (pat.type === 'equals') {
          if (input.toLowerCase() === pat.text.toLowerCase()) return { intent };
        } else if (pat.type === 'contains') {
          if (input.toLowerCase().includes(pat.text.toLowerCase())) return { intent };
        }
      }
    }

    // 2. Fallback: use Lucene full-text search
    if (this.index) {
      const results = this.index.search(input);
      if (results.length > 0) {
        const best = this.patternMap.get(results[0].ref);
        if (best) {
          this.logger.debug(`Lucene matched "${input}" → pattern "${best.text}" → intent "${best.intent.name}"`);
          return { intent: best.intent };
        }
      }
    }

    // 3. Still nothing → return null (caller can handle fallback intent)
    return null;
  }

  pickResponse(intent: NluIntent) {
    const actives = (intent.responses ?? []).filter((r) => r.active);
    return actives.length > 0 ? actives[0].template : null;
  }

  async getReply(userMessage: string) {
    const match = this.match(userMessage);
    if (!match) {
      return { reply: "Sorry, I didn’t understand that.", intent: null };
    }

    const reply = this.pickResponse(match.intent);
    return {
      reply: reply ?? "I found your intent but no response is defined.",
      intent: match.intent.name,
    };
    
  }
}
