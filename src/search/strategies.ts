import type { estypes } from '@elastic/elasticsearch';
import { esClient, AGENTS_INDEX } from '../lib/es-client.ts';
import type { AgentDoc } from '../schemas/agent.schema.ts';

export interface SearchResult {
  agent_id: string;
  score: number;
  agent: AgentDoc;
}

/**
 * Búsqueda por intención en lenguaje natural.
 * Busca en name (x4), description (x2) y skills.tags con analyzer español (x6).
 */
export async function searchByIntent(query: string, size = 10): Promise<SearchResult[]> {
  // Estrategia híbrida:
  // - name (x4) y description (x2): texto analizado con stemmer español
  // - skills.tags.analyzed (x6): keyword con sub-campo text — conecta "traducir" → "traducción"
  // - skills.tags (x2, fuzzy): fallback exacto/fuzzy sobre el keyword original
  const esQuery: estypes.QueryDslQueryContainer = {
    bool: {
      should: [
        {
          multi_match: {
            query,
            fields: ['name^4', 'description^2', 'skills.name^3'],
            type: 'best_fields',
            fuzziness: 'AUTO',
            prefix_length: 2,
          },
        },
        {
          match: {
            'skills.tags.analyzed': {
              query,
              boost: 6,
            },
          },
        },
        {
          match: {
            'skills.tags': {
              query,
              fuzziness: 'AUTO',
              prefix_length: 2,
              boost: 2,
            },
          },
        },
      ],
      minimum_should_match: 1,
    },
  };

  return runSearch(esQuery, size);
}

/**
 * Búsqueda exacta por tag de skill.
 */
export async function searchByKeyword(keyword: string, size = 10): Promise<SearchResult[]> {
  const esQuery: estypes.QueryDslQueryContainer = {
    term: { 'skills.tags': keyword.toLowerCase() },
  };

  return runSearch(esQuery, size);
}

/**
 * Búsqueda por dominio exacto.
 */
export async function searchByDomain(domain: string, size = 10): Promise<SearchResult[]> {
  const esQuery: estypes.QueryDslQueryContainer = {
    term: { domain },
  };

  return runSearch(esQuery, size);
}

/**
 * Agentes similares a uno dado (More Like This).
 */
export async function searchSimilarTo(agentId: string, size = 5): Promise<SearchResult[]> {
  const esQuery: estypes.QueryDslQueryContainer = {
    more_like_this: {
      fields: ['name', 'description', 'skills.name', 'skills.tags'],
      like: [{ _index: AGENTS_INDEX, _id: agentId }],
      min_term_freq: 1,
      min_doc_freq: 1,
    },
  };

  return runSearch(esQuery, size);
}

async function runSearch(query: estypes.QueryDslQueryContainer, size: number): Promise<SearchResult[]> {
  const response = await esClient.search<AgentDoc>({
    index: AGENTS_INDEX,
    size,
    query,
  });

  return response.hits.hits
    .filter((hit): hit is typeof hit & { _source: AgentDoc; _id: string } =>
      hit._source !== undefined,
    )
    .map((hit) => ({
      agent_id: hit._id,
      score: hit._score ?? 0,
      agent: hit._source,
    }));
}

