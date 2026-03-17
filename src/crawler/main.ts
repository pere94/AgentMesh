import fs from 'fs/promises';
import path from 'path';
import { Client, HttpConnection } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
import { tryUrlsWithRetries } from './engine.ts';
import { AgentManifestSchema, type AgentDoc } from '../schemas/agent.schema.ts';

dotenv.config();

const ROOT = process.cwd();
const SEEDS_FILE = path.join(ROOT, 'seeds.txt');
const INDEX = 'agents';

const client = new Client({
  node: process.env.ELASTIC_URL ?? 'http://localhost:9200',
  Connection: HttpConnection,
});

function canonicalSeeds(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

function makeCandidates(seed: string): string[] {
  let base = seed;
  if (!/^https?:\/\//i.test(seed)) base = `https://${seed}`;
  const u = base.replace(/\/$/, '');
  return [
    `${u}/.well-known/agent.json`,      // A2A canónico
    `${u}/.well-known/ai-agent.json`,   // retrocompat
    `${u}/ai-agent.json`,              // retrocompat sin .well-known
  ];
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

async function saveAgent(doc: AgentDoc): Promise<void> {
  await client.index({
    index: INDEX,
    id: doc.agent_id,
    document: doc,
  });
}

export async function runCrawl(concurrency = 6): Promise<void> {
  const raw = await fs.readFile(SEEDS_FILE, 'utf-8');
  const seeds = canonicalSeeds(raw);
  console.log(`🌱 Seeds cargadas: ${seeds.length}`);

  let saved = 0;
  let skipped = 0;

  const tasks = seeds.map((seed) => async () => {
    const urls = makeCandidates(seed);
    const hit = await tryUrlsWithRetries(urls, { timeout: 6000, retries: 1 });

    if (!hit) {
      console.log(`- Sin manifiesto: ${seed}`);
      skipped++;
      return;
    }

    const parsed = AgentManifestSchema.safeParse(hit.result.json);
    if (!parsed.success) {
      console.warn(`⚠️  Manifiesto inválido en ${hit.url}: ${parsed.error.issues[0]?.message}`);
      skipped++;
      return;
    }

    const manifest = parsed.data;
    const agent_id = manifest.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const doc: AgentDoc = {
      ...manifest,
      agent_id,
      domain: extractDomain(manifest.url),
      discovered_at: new Date().toISOString(),
    };

    await saveAgent(doc);
    console.log(`✅ Guardado: ${doc.agent_id} (${hit.url})`);
    saved++;
  });

  let i = 0;
  async function worker() {
    while (true) {
      const idx = i++;
      if (idx >= tasks.length) return;
      try {
        await tasks[idx]?.();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`❌ Error procesando seed[${idx}]: ${msg}`);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()),
  );

  console.log(`\n📊 Resultado: ${saved} guardados, ${skipped} sin manifiesto.`);
}

if ((import.meta as any).main) {
  runCrawl().catch((e: unknown) => {
    console.error('Error en el crawl:', e);
    process.exit(1);
  });
}
