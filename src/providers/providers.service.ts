// src/providers/providers.service.ts
import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ILike, Repository } from "typeorm";
import { Provider } from "./providers.entity";
import * as lunr from "lunr";

@Injectable()
export class ProvidersService implements OnModuleInit {
  constructor(
    @InjectRepository(Provider) private readonly repo: Repository<Provider>
  ) {}

  /** In-memory FT index */
  private idx!: lunr.Index;
  /** Quick ref lookup from lunr ref -> Provider */
  private store = new Map<string, Provider>();

  async onModuleInit() {
    // 1) Seed if empty (your existing code)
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

    // 2) Build the Lunr index
    await this.rebuildIndex();
  }

  /** Rebuild Lunr index from DB (call on startup and after bulk changes) */
  async rebuildIndex() {
    const all = await this.repo.find();
    this.store.clear();

    // Build index with boosted fields
    this.idx = lunr(function () {
      this.ref("id");                  // reference field
      this.field("name", { boost: 5 }); // most important
      this.field("city", { boost: 3 });
      this.field("zip",  { boost: 6 }); // very high for direct PIN hits

      // Disable stemming for better Indian names/localities if you like:
      // this.pipeline.remove(lunr.stemmer);
      // this.searchPipeline.remove(lunr.stemmer);

      all.forEach((p) => {
        // ref must be string
        const doc = {
          id: String(p.id),
          name: p.name,
          city: p.city,
          zip: p.zip,
        };
        this.add(doc);
      });
    });

    for (const p of all) this.store.set(String(p.id), p);
  }

  // ---------- Existing helpers (kept) ----------
  findAll() {
    return this.repo.find();
  }

  findByZip(zip: string) {
    // Keep pincode as direct SQL exact match (fast with DB index)
    return this.repo.find({ where: { zip } });
  }

  async findByCity(city: string) {
    if (city.trim().toLowerCase() === "hyderabad") return this.findAll();
    return this.repo.find({ where: { city: ILike(`%${city}%`) } });
  }

  cheapest(limit = 3) {
    return this.repo.createQueryBuilder("p")
      .orderBy("p.pricingPerMonth", "ASC")
      .limit(limit)
      .getMany();
  }

  cheapestByZip(zip: string, limit = 3) {
    return this.repo.createQueryBuilder("p")
      .where("p.zip = :zip", { zip })
      .orderBy("p.pricingPerMonth", "ASC")
      .limit(limit)
      .getMany();
  }

  cheapestByCity(city: string, limit = 3) {
    if (city.trim().toLowerCase() === "hyderabad") return this.cheapest(limit);
    return this.repo.createQueryBuilder("p")
      .where("LOWER(p.city) LIKE LOWER(:city)", { city: `%${city}%` })
      .orderBy("p.pricingPerMonth", "ASC")
      .limit(limit)
      .getMany();
  }

  // ---------- New: Lunr-powered free-text search ----------
  /**
   * Smart search:
   *  - If a 6-digit PIN is present -> use DB exact zip (best source of truth)
   *  - Else use Lunr full-text on name/city/zip with term prefix
   */
  async searchSmart(query: string, limit = 20): Promise<Provider[]> {
    const q = (query ?? "").trim();
    if (!q) return [];

    // PIN first: prefer SQL for authoritative results
    const zip = q.match(/\b\d{6}\b/)?.[0];
    if (zip) {
      return this.repo.find({
        where: { zip },
        order: { name: "ASC" },
        take: limit,
      });
    }

    // Build a Lunr prefix query: each token becomes "token*"
    const tokens = (q.toLowerCase().match(/[a-z0-9]+/g) ?? []).slice(0, 6);
    if (tokens.length === 0) return [];

    const lunrQuery = tokens.map(t => `${t}*`).join(" ");

    // Run lunr search
    let hits: lunr.Index.Result[] = [];
    try {
      hits = this.idx.search(lunrQuery);
    } catch {
      // If lunr threw (e.g. special chars), retry a safer join
      hits = this.idx.search(tokens.map(t => `${t}*`).join(" "));
    }

    // Map hits back to Providers, preserve ranking
    const results: Provider[] = [];
    for (const h of hits.slice(0, limit)) {
      const doc = this.store.get(h.ref);
      if (doc) results.push(doc);
    }
    return results;
  }

  /**
   * Keep index in sync when data changes (use these from your CRUD paths)
   */
  async addOrUpdate(p: Provider) {
    await this.repo.save(p);
    // update store + index incrementally
    this.store.set(String(p.id), p);
    // lunr doesn't have true update; simplest is rebuild or remove+add:
    await this.rebuildIndex();
  }

  async remove(id: number) {
    await this.repo.delete(id);
    this.store.delete(String(id));
    await this.rebuildIndex();
  }

  // ---------- Optional: keep your previous heuristic too ----------
  async findByQueryText(text: string) {
    // Prefer the new smart search that incorporates pincode + lunr ranking
    const viaSmart = await this.searchSmart(text);
    if (viaSmart.length) return viaSmart;

    // Fallback to your previous heuristic if needed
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
}
