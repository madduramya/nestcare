import { Injectable } from "@nestjs/common";
import { ProvidersService } from "../providers/providers.service";
import { ServiceProviderNLU } from "../nlu/nlu"; // TF-IDF + classifier
import { bestFuzzyMatch } from "../nlu/util";
import { Inject } from "@nestjs/common";
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from "cache-manager";

@Injectable()
export class ChatService {
  private supportPhone: string;
  private nlu: ServiceProviderNLU;

  constructor(private readonly providers: ProvidersService,
    // inject ProvidersService to access provider data
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {
    this.supportPhone = process.env.SUPPORT_PHONE || "18001234567";
    this.nlu = new ServiceProviderNLU(); // trains on startup
    
  }

  private disclaimer() {
    // standard disclaimer message
    return "This chatbot provides general information only. For emergencies, call 112.";
  }

  async handleMessage(text: string) {
    // main method to handle user messages
    // Trim and check for empty input
    const userText = (text || "").trim();
    if (!userText) {
      return {
        intent: "OTHER",
        reply:
          "Ask for providers by locality/ZIP (e.g., Madhapur / 500034), or phone/price of a provider by name.",
        disclaimer: this.disclaimer(),
      };
    }

    const pred = this.nlu.predict(userText); // service provider intent is predicted here
    if (pred.label !== "SERVICE_PROVIDER") {
      return {
        intent: "OTHER",
        reply:
          'I handle provider-related queries. Try “providers in hyderabad”, “providers near 500034”, or “price of "Green Meadows Home"”.',
        disclaimer: this.disclaimer(),
        prob: pred.prob,
      };
    }

    // --- Name-specific requests (phone/price) ---
    const lower = userText.toLowerCase();
    const wantsPhone = /(phone|call|contact|number)/.test(lower);
    const wantsPrice = /(price|cost|fees|charges)/.test(lower);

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
          intent: "SERVICE_PROVIDER",
          reply: `I couldn't find "${name}". Try the exact or quoted provider name.`,
          disclaimer: this.disclaimer(),
        };
      }
      const p = rows.find((r) => r.name === m.name)!;
      if (wantsPhone) {
        return {
          intent: "SERVICE_PROVIDER",
          reply: `${p.name} phone: ${p.phone}.`,
          disclaimer: this.disclaimer(),
          providers: [p],
        };
      }
      if (wantsPrice) {
        return {
          intent: "SERVICE_PROVIDER",
          reply: `${
            p.name
          } monthly pricing: ₹${p.pricingPerMonth.toLocaleString("en-IN")}.`,
          disclaimer: this.disclaimer(),
          providers: [p],
        };
      }
    }

    // --- Unified lookup for everything else (city/locality/zip/name/hyderabad) ---
    const rows = await this.providers.findByQueryText(userText);

    if (!rows.length) {
      return {
        intent: "SERVICE_PROVIDER",
        reply: "No providers found for your request.",
        disclaimer: this.disclaimer(),
      };
    }

    // Optional: cheapest top N when user asks for “cheapest …”
    const wantsCheapest = /(cheap|cheapest|lowest|budget)/.test(lower);
    if (wantsCheapest) {
      const lm = lower.match(/top\s*(\d{1,2})/);
      const limit = lm
        ? Math.min(parseInt(lm[1], 10), rows.length)
        : Math.min(3, rows.length);
      const sorted = [...rows].sort(
        (a, b) => a.pricingPerMonth - b.pricingPerMonth
      );
      const picked = sorted.slice(0, limit);
      return {
        intent: "SERVICE_PROVIDER",
        providers: picked,
        reply: `Cheapest ${picked.length} option(s):`,
        disclaimer: this.disclaimer(),
      };
    }

    return {
      intent: "SERVICE_PROVIDER",
      providers: rows,
      reply: `Found ${rows.length} provider(s). Would you like phone numbers or pricing details?`,
      disclaimer: this.disclaimer(),
    };
  }
}
