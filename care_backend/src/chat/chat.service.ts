import { Injectable, Inject, Logger } from '@nestjs/common';
import { ProvidersService } from '../providers/providers.service';
import { ServiceProviderNLU } from '../nlu/nlu'; // TF-IDF + classifier
import { bestFuzzyMatch } from '../nlu/util';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatSession } from './entities/chat-session.entity';
import { ChatMessage } from './entities/chat-message.entity';

type BotPayload = {
  intent: string;
  reply: string;
  disclaimer: string;
  providers?: {
    id: number;
    name: string;
    city?: string;
    zip?: string;
    pricingPerMonth?: number;
    phone?: string;
  }[];
  prob?: number;
};

@Injectable()
export class ChatService {
  private readonly supportPhone = process.env.SUPPORT_PHONE || '18001234567';
  private readonly nlu = new ServiceProviderNLU(); // trains on startup
  private readonly CHAT_TTL_SEC = 180; // reply cache (seconds)
  private logger = new Logger(ChatService.name);

  constructor(
    private readonly providers: ProvidersService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    @InjectRepository(ChatSession)
    private readonly sessRepo: Repository<ChatSession>,
    @InjectRepository(ChatMessage)
    private readonly msgRepo: Repository<ChatMessage>,
  ) {}

  // ---------- misc ----------
  private disclaimer() {
    return 'This chatbot provides general information only. For emergencies, call 112.';
  }

  // ---------- caching: generic text → providers ----------
  private async cachedProvidersByText(q: string) {
    const key = `providers|q=${this.norm(q)}`;
    const t0 = Date.now();
    const hit = await this.cacheManager.get<any[]>(key);
    if (hit) {
      this.logger.debug(`Cache HIT: ${key} (${Date.now() - t0}ms)`);
      return hit;
    }
    this.logger.debug(`Cache MISS: ${key}`);
    const rows = await this.providers.findByQueryText(q);
    await this.cacheManager.set(key, rows, 120_000); // 120s TTL (ms)
    return rows;
  }

  // ---------- persistence helpers ----------
  private async getOrCreateSession(sessionId?: string) {
    if (sessionId) {
      const s = await this.sessRepo.findOne({ where: { id: sessionId } });
      if (s) return s;
    }
    const s = this.sessRepo.create({ status: 'open' });
    return this.sessRepo.save(s);
  }

  private async saveMessage(
    session: ChatSession,
    sender: 'user' | 'bot',
    message: string,
  ) {
    const m = this.msgRepo.create({ session, sender, message });
    return this.msgRepo.save(m);
  }

  // ---------- formatting ----------
  private formatBotMessage(payload: Pick<BotPayload, 'reply' | 'providers'>) {
    const lines: string[] = [payload.reply];
    if (payload.providers?.length) {
      lines.push('Providers:');
      for (const p of payload.providers) {
        const price =
          typeof p.pricingPerMonth === 'number'
            ? `₹${p.pricingPerMonth.toLocaleString('en-IN')}`
            : '₹—';
        const phone = p.phone ?? '—';
        const cityZip = [p.city, p.zip].filter(Boolean).join(' ');
        lines.push(`${p.name} — ${cityZip} — ${price} — ${phone}`);
      }
    }
    return lines.join('\n');
  }

  // ---------- reply-cache helpers ----------
  private norm(s: string) {
    return (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }
  private shouldBypassCache(text: string) {
    if (!text) return true;
    if (text.length > 500) return true;
    if (/\b(otp|password|email|phone|mobile)\b/i.test(text)) return true;
    return false;
  }
  private keyForReply(text: string, sessionId?: string) {
    const scope = sessionId ? `sid=${sessionId}|` : '';
    return `chat:reply|${scope}q=${this.norm(text)}`;
  }

  private async withReplyCache<T extends object>(
    text: string,
    sessionId: string | undefined,
    build: () => Promise<T>,
  ): Promise<T> {
    const bypass = this.shouldBypassCache(text);
    const key = this.keyForReply(text, sessionId);

    if (!bypass) {
      const hit = await this.cacheManager.get<T>(key);
      if (hit) return hit;
    }

    const val = await build();
    if (!bypass) {
      await this.cacheManager.set(key, val, {
        ttl: this.CHAT_TTL_SEC * 1000,
      } as any); // ms TTL
    }
    return val;
  }

  // ---------- light slot extraction ----------
  private extractZip(text: string): string | undefined {
    return (text.match(/\b\d{6}\b/) || [])[0];
  }
  private extractCity(text: string): string | undefined {
    const m = text.match(
      /\b(hyderabad|ameerpet|madhapur|jubilee hills|secunderabad)\b/i,
    );
    return m?.[0];
  }

  // ----------------------------------------

  async handleMessage(text: string, sessionId?: string) {
    const session = await this.getOrCreateSession(sessionId);

    const userText = (text || '').trim();
    await this.saveMessage(session, 'user', userText);

    const payload = await this.withReplyCache<BotPayload>(
      userText,
      session.id,
      async () => {
        if (!userText) {
          return {
            intent: 'OTHER',
            reply:
              'Ask for providers by locality/ZIP (e.g., Madhapur / 500034), or phone/price of a provider by name.',
            disclaimer: this.disclaimer(),
          };
        }

        const pred = this.nlu.predict(userText);
        if (pred.label !== 'SERVICE_PROVIDER') {
          return {
            intent: 'OTHER',
            reply:
              'I handle provider-related queries. Try “providers in hyderabad”, “providers near 500034”, or “price of "Green Meadows Home"”.',
            disclaimer: this.disclaimer(),
            prob: pred.prob,
          };
        }

        const lower = userText.toLowerCase();
        const wantsPhone = /(phone|call|contact|number)/.test(lower);
        const wantsPrice = /(price|cost|fees|charges)/.test(lower);

        // -------- provider-by-name branch --------
        const quoted = userText.match(/"([^"]+)"|'([^']+)'/);
        let name = quoted ? (quoted[1] || quoted[2]).trim() : undefined;
        if (!name) {
          const m = userText.match(/(?:of|for)\s+([a-zA-Z][a-zA-Z\s]+)$/);
          if (m) name = m[1].trim();
        }

        if (name && (wantsPhone || wantsPrice)) {
          const rows = await this.providers.findAll();
          const names = rows.map((r) => r.name);
          const m = bestFuzzyMatch(name, names);
          if (!m || m.score > 5) {
            return {
              intent: 'SERVICE_PROVIDER',
              reply: `I couldn't find "${name}". Try the exact or quoted provider name.`,
              disclaimer: this.disclaimer(),
            };
          }
          const p = rows.find((r) => r.name === m.name)!;
          if (wantsPhone) {
            return {
              intent: 'SERVICE_PROVIDER',
              reply: `${p.name} phone: ${p.phone}.`,
              disclaimer: this.disclaimer(),
              providers: [p],
            };
          }
          if (wantsPrice) {
            return {
              intent: 'SERVICE_PROVIDER',
              reply: `${p.name} monthly pricing: ₹${p.pricingPerMonth.toLocaleString('en-IN')}.`,
              disclaimer: this.disclaimer(),
              providers: [p],
            };
          }
        }

        // -------- fallback: generic text search --------
        const rows = await this.cachedProvidersByText(userText);

        if (!rows.length) {
          return {
            intent: 'SERVICE_PROVIDER',
            reply: 'No providers found for your request.',
            disclaimer: this.disclaimer(),
          };
        }

        const wantsCheapest = /(cheap|cheapest|lowest|budget)/.test(lower);
        if (wantsCheapest) {
          const lm = lower.match(/top\s*(\d{1,2})/);
          const limit = lm
            ? Math.min(parseInt(lm[1], 10), rows.length)
            : Math.min(3, rows.length);
          const sorted = [...rows].sort(
            (a, b) => a.pricingPerMonth - b.pricingPerMonth,
          );
          const picked = sorted.slice(0, limit);
          return {
            intent: 'SERVICE_PROVIDER',
            providers: picked,
            reply: `Cheapest ${picked.length} option(s):`,
            disclaimer: this.disclaimer(),
          };
        }

        return {
          intent: 'SERVICE_PROVIDER',
          providers: rows,
          reply: `Found ${rows.length} provider(s). Would you like phone numbers or pricing details?`,
          disclaimer: this.disclaimer(),
        };
      },
    );

    const botText = this.formatBotMessage({
      reply: payload.reply,
      providers: payload.providers,
    });
    await this.saveMessage(session, 'bot', botText);

    return {
      sessionId: session.id,
      ...payload,
      reply: botText,
    };
  }

  async getHistory(sessionId: string) {
    return this.msgRepo.find({
      where: { session: { id: sessionId } },
      relations: ['session'],
      order: { createdAt: 'ASC' },
    });
  }
}
