import { Hono } from 'hono';
import { z } from 'zod';
import {
  searchByIntent,
  searchByKeyword,
  searchByDomain,
  searchSimilarTo,
} from '../search/strategies.ts';

const search = new Hono();

const IntentQuerySchema = z.object({
  q: z.string().min(1, 'El parámetro q es obligatorio'),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const KeywordQuerySchema = z.object({
  keyword: z.string().min(1),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const DomainQuerySchema = z.object({
  domain: z.string().min(1),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
});

/**
 * GET /search/intent?q=necesito traducir documentos&size=5
 * Búsqueda por intención en lenguaje natural.
 */
search.get('/intent', async (c) => {
  const parsed = IntentQuerySchema.safeParse(Object.fromEntries(new URL(c.req.url).searchParams));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Parámetros inválidos' }, 400);
  }
  const results = await searchByIntent(parsed.data.q, parsed.data.size);
  return c.json({ total: results.length, results });
});

/**
 * GET /search/keyword?keyword=NLP&size=5
 * Búsqueda exacta por keyword de capability.
 */
search.get('/keyword', async (c) => {
  const parsed = KeywordQuerySchema.safeParse(Object.fromEntries(new URL(c.req.url).searchParams));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Parámetros inválidos' }, 400);
  }
  const results = await searchByKeyword(parsed.data.keyword, parsed.data.size);
  return c.json({ total: results.length, results });
});

/**
 * GET /search/domain?domain=localhost
 * Listar todos los agentes de un dominio.
 */
search.get('/domain', async (c) => {
  const parsed = DomainQuerySchema.safeParse(Object.fromEntries(new URL(c.req.url).searchParams));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Parámetros inválidos' }, 400);
  }
  const results = await searchByDomain(parsed.data.domain, parsed.data.size);
  return c.json({ total: results.length, results });
});

/**
 * GET /search/similar/:agentId
 * Agentes similares a uno dado.
 */
search.get('/similar/:agentId', async (c) => {
  const agentId = c.req.param('agentId');
  const size = Number(new URL(c.req.url).searchParams.get('size') ?? '5');
  const results = await searchSimilarTo(agentId, Math.min(size, 20));
  return c.json({ total: results.length, results });
});

export { search };
