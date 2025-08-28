// scripts/seed-nlu.ts (run with ts-node)
import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource } from 'typeorm';
import ds from '../data-source';
import { NluIntent } from 'src/nlu/entities/intent.entity';
import { NluPattern } from 'src/nlu/entities/pattern.entity';
import { NluResponse } from 'src/nlu/entities/response.entity';

type TrainingJson = {
  SERVICE_PROVIDER: string[];
  OTHER: string[];
};

async function ensureIntent(
  name: string,
  description: string,
  priority: number,
  responses: string[],
  regexPatterns: string[] = [],
) {
  const intentRepo = ds.getRepository(NluIntent);
  const patternRepo = ds.getRepository(NluPattern);
  const respRepo = ds.getRepository(NluResponse);

  let intent = await intentRepo.findOne({ where: { name }, relations: ['patterns', 'responses'] });
  if (!intent) {
    intent = await intentRepo.save({ name, description, priority });
  } else {
    intent.description = description;
    intent.priority = priority;
    await intentRepo.save(intent);
  }

  // add regex patterns (idempotent on text)
  for (const pat of regexPatterns) {
    const exists = intent.patterns?.some((p) => p.type === 'regex' && p.text === pat);
    if (!exists) {
      await patternRepo.save({ intent, type: 'regex', text: pat });
    }
  }

  // add responses (idempotent on template)
  for (const t of responses) {
    const exists = intent.responses?.some((r) => r.template === t);
    if (!exists) {
      await respRepo.save({ intent, template: t, active: true });
    }
  }

  return intent;
}

async function addContainsPatterns(intent: NluIntent, phrases: string[]) {
  const patternRepo = ds.getRepository(NluPattern);
  const existing = await patternRepo.find({ where: { intent } });
  const existingSet = new Set(existing.filter(e => e.type === 'contains').map(e => e.text.toLowerCase()));

  for (const phrase of phrases) {
    const t = phrase.trim();
    if (!t) continue;
    if (!existingSet.has(t.toLowerCase())) {
      await patternRepo.save({ intent, type: 'contains', text: t });
    }
  }
}

async function main() {
  await ds.initialize();

  // 1) Load your training_data.json (the exact structure you pasted)
  const raw = fs.readFileSync(path.join(__dirname, 'training_data.json'), 'utf8');
  const data = JSON.parse(raw) as TrainingJson;

  // 2) Create canonical intents with robust regex patterns
  // Extract city or zip:
  //  - city (wordy): (?<city>[A-Za-z][A-Za-z\s-]{2,})
  //  - zip (6 digits, India): (?<zip>\b\d{6}\b)
  const providersInCityOrZip = await ensureIntent(
    'providers_in_city_or_zip',
    'Find providers in a given city or ZIP',
    100,
    ['Found {{count}} providers in {{place}}.'],
    [
      String.raw`providers?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
      String.raw`providers?\s+(?:near|around)\s+(?<zip>\b\d{6}\b)`,
      String.raw`homes?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
      String.raw`homes?\s+(?:near|around)\s+(?<zip>\b\d{6}\b)`,
      String.raw`care\s+homes?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
      String.raw`senior\s+(?:living|care)\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
    ],
  );

  await ensureIntent(
  'find_providers_by_city',
  'Find providers in a city',
  100,
  ['Found {{count}} providers in {{place}}.'],
  [
    String.raw`providers?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
    String.raw`homes?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
    String.raw`care\s+homes?\s+in\s+(?<city>[A-Za-z][A-Za-z\s-]{2,})\b`,
  ],
);


  const providerPhone = await ensureIntent(
    'provider_phone',
    'Get phone for a specific provider',
    90,
    ['{{name}}: {{phone}}'],
    [
      String.raw`(?:phone\s*(?:number)?\s*of|contact|call)\s+(?:"(?<name>[^"]+)"|(?<name>[A-Za-z][A-Za-z\s-]{2,}))`,
    ],
  );

  const providerPrice = await ensureIntent(
    'provider_price',
    'Get monthly price for a provider',
    90,
    ['{{name}}: ₹{{price}} per month'],
    [
      String.raw`(?:price|cost|fees|monthly\s+price)\s+(?:of\s+)?(?:"(?<name>[^"]+)"|(?<name>[A-Za-z][A-Za-z\s-]{2,}))`,
    ],
  );

  const cheapestInArea = await ensureIntent(
    'cheapest_in_area',
    'List cheapest providers, optionally in a city',
    80,
    ['Here are the {{n}} lowest priced options{{scope}}.'],
    [
      String.raw`(?:cheapest|lowest\s+price)(?:\s+(?:in|near)\s+(?<city>[A-Za-z][A-Za-z\s-]{2,}))?`,
    ],
  );

  const countInArea = await ensureIntent(
    'count_in_area',
    'Count providers, optionally in a city',
    70,
    ['There are {{count}} providers{{scope}}.'],
    [
      String.raw`(?:how\s+many|count)\s+providers?(?:\s+(?:in|at)\s+(?<city>[A-Za-z][A-Za-z\s-]{2,}))?`,
    ],
  );

  const smalltalk = await ensureIntent(
    'smalltalk',
    'Greetings / small talk',
    10,
    ['Hello! How can I help you today?'],
    [
      String.raw`^(?:hi|hello|hey|thanks|thank\s+you|goodbye|bye)\b`,
    ],
  );

  // 3) Use your JSON phrases as fallback "contains" patterns
  await addContainsPatterns(providersInCityOrZip, data.SERVICE_PROVIDER || []);
  await addContainsPatterns(smalltalk, data.OTHER || []);

  console.log('Seeded NLU from JSON + canonical regex patterns.');
  await ds.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
