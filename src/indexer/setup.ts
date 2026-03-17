import { Client, HttpConnection } from '@elastic/elasticsearch';
import dotenv from 'dotenv';

dotenv.config();

// Bun no es compatible con UndiciConnection (default). HttpConnection usa
// node:http directamente y funciona correctamente en Bun.
const client = new Client({
  node: process.env.ELASTIC_URL ?? 'http://localhost:9200',
  Connection: HttpConnection,
});

async function initIndex() {
  const indexName = 'agents';

  try {
    console.log(`📡 Conectando a Elasticsearch en ${process.env.ELASTIC_URL}...`);

    // 1. Verificar existencia del índice
    // Usamos catch para manejar el error 404 si no existe
    const exists = await client.indices.exists({ index: indexName }).catch(() => false);
    
    if (exists) {
      console.log(`🗑️  Borrando índice '${indexName}' existente...`);
      await client.indices.delete({ index: indexName });
    }

    // 2. Crear el índice con el mapping
    await client.indices.create({
      index: indexName,
      settings: {
        number_of_shards: 1,
        number_of_replicas: 0
      },
      mappings: {
        properties: {
          agent_id:        { type: 'keyword' },
          domain:          { type: 'keyword' },
          name:            { type: 'text', analyzer: 'spanish' },
          description:     { type: 'text', analyzer: 'spanish' },
          url:             { type: 'keyword' },
          protocolVersion: { type: 'keyword' },
          version:         { type: 'keyword' },
          discovered_at:   { type: 'date' },
          defaultInputModes:  { type: 'keyword' },
          defaultOutputModes: { type: 'keyword' },
          capabilities: {
            properties: {
              pushNotifications:     { type: 'boolean' },
              stateTransitionHistory: { type: 'boolean' },
              streaming:             { type: 'boolean' },
            },
          },
          skills: {
            properties: {
              id:          { type: 'keyword' },
              name:        { type: 'text', analyzer: 'spanish' },
              description: { type: 'text', analyzer: 'spanish' },
              tags: {
                type: 'keyword',
                fields: {
                  // sub-campo analizado para búsqueda semántica con stemmer español
                  analyzed: { type: 'text', analyzer: 'spanish' },
                },
              },
              inputModes:  { type: 'keyword' },
              outputModes: { type: 'keyword' },
            },
          },
        },
      }
    });

    console.log(`✅ ¡Éxito! Índice '${indexName}' creado y mapeado.`);
  } catch (error: any) {
    // Si el error es de conexión, Bun lo lanzará aquí
    console.error(`❌ Error en el setup:`, error.message);
    if (error.meta?.body) {
      console.error(`📦 Info de ES:`, JSON.stringify(error.meta.body, null, 2));
    }
    process.exit(1);
  }
}

initIndex();