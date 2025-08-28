import { Injectable, OnModuleInit, Inject, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ILike, Repository } from "typeorm";
import { Provider } from "./providers.entity";
import * as lunr from "lunr";
import { CACHE_MANAGER, Cache } from "@nestjs/cache-manager"; // <-- import Cache from Nest

@Injectable()
export class ProvidersService implements OnModuleInit {
  private idx!: lunr.Index;
  private store = new Map<string, Provider>();
  private readonly logger = new Logger(ProvidersService.name);
  private readonly TTL = 300; // seconds

  constructor(
    @InjectRepository(Provider) private readonly repo: Repository<Provider>,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  // ---------- tiny cache helpers ----------
  private key(parts: Record<string, any>) {
    return "providers|" + Object.entries(parts)
      .map(([k, v]) => `${k}=${String(v ?? "").toLowerCase().trim()}`)
      .join("|");
  }

  private async fromCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlSec = this.TTL
  ): Promise<T> {
    const hit = await this.cache.get<T>(key);
    if (hit !== undefined && hit !== null) {
      this.logger.debug(`Cache HIT: ${key}`);
      return hit;
    }
    this.logger.debug(`Cache MISS: ${key}`);
    const val = await fetcher();
    // cache-manager v5 expects ms & an options object
    await this.cache.set(key, val, { ttl: ttlSec * 1000 } as any);
    return val;
  }

  private async invalidateAll() {
    try {
      // Try Redis SCAN when available
      // @ts-ignore
      const client = (this.cache as any).store?.client as import('ioredis').Redis | undefined;
      if (client?.scan) {
        const patterns = ['providers|*', 'chat:reply|*']; // also clear chat replies (optional)
        for (const pattern of patterns) {
          let cursor = '0';
          const del: string[] = [];
          do {
            const [next, batch] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 200);
            cursor = next;
            del.push(...batch);
          } while (cursor !== '0');
          if (del.length) await client.del(...del);
        }
        return;
      }
      // Fallback: reset whole store (in-memory)
      // @ts-ignore
      if (typeof (this.cache as any).store?.reset === 'function') {
        // @ts-ignore
        await (this.cache as any).store.reset();
      }
    } catch (e) {
      this.logger.warn(`Cache invalidation failed: ${e}`);
    }
  }
  // ----------------------------------------

  async onModuleInit() {
    const count = await this.repo.count();
    if (count === 0) {
      const seed: Partial<Provider>[] = [
        { name: "Sunrise Elder Care",  city: "Ameerpet",     zip: "500002", pricingPerMonth: 22000, phone: "+91-90000-00001" },
        { name: "Green Meadows Home",  city: "Ameerpet",     zip: "500034", pricingPerMonth: 26000, phone: "+91-90000-00002" },
        { name: "Lotus Senior Living", city: "Jubilee Hills",zip: "500033", pricingPerMonth: 24000, phone: "+91-90000-00003" },
        { name: "Silver Lining Care",  city: "Ameerpet",     zip: "500016", pricingPerMonth: 30000, phone: "+91-90000-00004" },
        { name: "Harmony Old Age Home",city: "Kukatpally",   zip: "500072", pricingPerMonth: 28000, phone: "+91-90000-00005" },
        { name: "CareNest Residency",  city: "Miyapur",      zip: "500049", pricingPerMonth: 25000, phone: "+91-90000-00006" },
        { name: "Shanti Senior Care",  city: "Gachibowli",   zip: "500032", pricingPerMonth: 27000, phone: "+91-90000-00007" },
        { name: "Aarogya Elder Home",  city: "Kukatpally",   zip: "500081", pricingPerMonth: 26000, phone: "+91-90000-00008" },
        { name: "Sukoon Senior Living",city: "Kukatpally",   zip: "500003", pricingPerMonth: 29000, phone: "+91-90000-00009" },
        { name: "Tranquil Care Home",  city: "Uppal",        zip: "500039", pricingPerMonth: 32000, phone: "+91-90000-00010" },
      ];
      await this.repo.save(seed);
      console.log("Seeded providers table (Hyderabad localities).");
    }
    await this.rebuildIndex();
  }

  async rebuildIndex() {
    const all = await this.repo.find();
    this.store.clear();

    this.idx = lunr(function () {
      this.ref("id");
      this.field("name", { boost: 5 });
      this.field("city", { boost: 3 });
      this.field("zip",  { boost: 6 });
      all.forEach((p) => {
        this.add({ id: String(p.id), name: p.name, city: p.city, zip: p.zip });
      });
    });

    for (const p of all) this.store.set(String(p.id), p);
  }

  // ---------- Cached read APIs ----------
  findAll() {
    return this.fromCache(this.key({ by: 'all' }), () => this.repo.find());
  }

  findByZip(zip: string) {
    return this.fromCache(this.key({ by: 'zip', zip }), () => this.repo.find({ where: { zip } }));
  }

  async findByCity(city: string) {
    if (city.trim().toLowerCase() === "hyderabad") return this.findAll();
    return this.fromCache(this.key({ by: 'city', city }),
      () => this.repo.find({ where: { city: ILike(`%${city}%`) } }));
  }

  cheapest(limit = 3) {
    return this.fromCache(this.key({ by: 'cheapest', limit }),
      () => this.repo.createQueryBuilder("p").orderBy("p.pricingPerMonth", "ASC").limit(limit).getMany());
  }

  cheapestByZip(zip: string, limit = 3) {
    return this.fromCache(this.key({ by: 'cheapest-zip', zip, limit }),
      () => this.repo.createQueryBuilder("p").where("p.zip = :zip", { zip })
        .orderBy("p.pricingPerMonth", "ASC").limit(limit).getMany());
  }

  cheapestByCity(city: string, limit = 3) {
    if (city.trim().toLowerCase() === "hyderabad") return this.cheapest(limit);
    return this.fromCache(this.key({ by: 'cheapest-city', city, limit }),
      () => this.repo.createQueryBuilder("p")
        .where("LOWER(p.city) LIKE LOWER(:city)", { city: `%${city}%` })
        .orderBy("p.pricingPerMonth", "ASC").limit(limit).getMany());
  }

  async searchSmart(query: string, limit = 20): Promise<Provider[]> {
    const q = (query ?? "").trim();
    if (!q) return [];

    const cacheKey = this.key({ by: 'smart', q, limit });
    return this.fromCache(cacheKey, async () => {
      const zip = q.match(/\b\d{6}\b/)?.[0];
      if (zip) {
        return this.repo.find({ where: { zip }, order: { name: "ASC" }, take: limit });
      }

      const tokens = (q.toLowerCase().match(/[a-z0-9]+/g) ?? []).slice(0, 6);
      if (tokens.length === 0) return [];

      const lunrQuery = tokens.map(t => `${t}*`).join(" ");
      let hits: lunr.Index.Result[] = [];
      try { hits = this.idx.search(lunrQuery); }
      catch { hits = this.idx.search(tokens.map(t => `${t}*`).join(" ")); }

      const results: Provider[] = [];
      for (const h of hits.slice(0, limit)) {
        const doc = this.store.get(h.ref);
        if (doc) results.push(doc);
      }
      return results;
    }, 180);
  }

  async findByQueryText(text: string) {
    const viaSmart = await this.searchSmart(text);
    if (viaSmart.length) return viaSmart;

    const q = text.toLowerCase();
    if (/\bhyderabad\b/.test(q)) return this.findAll();

    const words = q.match(/[a-z]+/g) || [];
    const candidate = words.filter(w => w.length >= 4).sort((a,b)=>b.length-a.length);
    for (const w of candidate) {
      const byCity = await this.findByCity(w);
      if (byCity.length) return byCity;
    }
    for (const w of candidate) {
      const byName = await this.repo.find({ where: { name: ILike(`%${w}%`) } });
      if (byName.length) return byName;
    }
    return [];
  }

  // ---------- Write APIs -> invalidate caches ----------
  async addOrUpdate(p: Provider) {
    await this.repo.save(p);
    this.store.set(String(p.id), p);
    await this.rebuildIndex();
    await this.invalidateAll();
  }

  async remove(id: number) {
    await this.repo.delete(id);
    this.store.delete(String(id));
    await this.rebuildIndex();
    await this.invalidateAll();
  }

  async findByServiceCityZip(
    serviceName: string,
    city?: string,
    zip?: string,
    limit = 20,
  ): Promise<Provider[]> {
    const qb = this.repo.createQueryBuilder('p')
      .leftJoin('p.servicesOffered', 'sp')
      .addSelect(['sp.id', 'sp.name'])
      .where('LOWER(sp.name) LIKE LOWER(:svc)', { svc: `%${serviceName}%` });

    if (city) qb.andWhere('LOWER(p.city) LIKE LOWER(:city)', { city: `%${city.toLowerCase()}%` });
    if (zip)  qb.andWhere('p.zip = :zip', { zip });

    qb.take(limit);
    return qb.getMany();
  }
}
