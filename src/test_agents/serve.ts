import type { AgentManifest } from '../schemas/agent.schema.ts';

interface AgentConfig {
  port: number;
  manifest: AgentManifest;
}

const agents: AgentConfig[] = [
  {
    port: 4001,
    manifest: {
      name: 'translator-v1',
      description: 'Traduce textos entre múltiples idiomas usando modelos de NLP',
      url: 'http://localhost:4001/a2a',
      protocolVersion: '0.2.2',
      version: '1.0.0',
      skills: [
        {
          id: 'translate-text',
          name: 'Traducir texto',
          description: 'Traduce texto de un idioma a otro',
          tags: ['traducción', 'idiomas', 'NLP', 'multilingüe'],
        },
      ],
      defaultInputModes: ['text'],
      defaultOutputModes: ['text'],
      capabilities: { pushNotifications: false, stateTransitionHistory: false, streaming: false },
    },
  },
  {
    port: 4002,
    manifest: {
      name: 'summarizer-v1',
      description: 'Resume documentos largos extrayendo los puntos clave mediante técnicas de NLP',
      url: 'http://localhost:4002/a2a',
      protocolVersion: '0.2.2',
      version: '1.0.0',
      skills: [
        {
          id: 'summarize-document',
          name: 'Resumir documento',
          description: 'Genera un resumen conciso de un texto largo',
          tags: ['resumen', 'documentos', 'extracción', 'NLP'],
        },
      ],
      defaultInputModes: ['text'],
      defaultOutputModes: ['text'],
      capabilities: { pushNotifications: false, stateTransitionHistory: false, streaming: false },
    },
  },
  {
    port: 4003,
    manifest: {
      name: 'classifier-v1',
      description: 'Clasifica textos por intención o categoría semántica para routing A2A',
      url: 'http://localhost:4003/a2a',
      protocolVersion: '0.2.2',
      version: '1.0.0',
      skills: [
        {
          id: 'classify-intent',
          name: 'Clasificar intención',
          description: 'Determina la intención o categoría semántica de un texto',
          tags: ['clasificación', 'intención', 'categorías', 'routing', 'NLP'],
        },
      ],
      defaultInputModes: ['text'],
      defaultOutputModes: ['text'],
      capabilities: { pushNotifications: false, stateTransitionHistory: false, streaming: false },
    },
  },
];

for (const { port, manifest } of agents) {
  Bun.serve({
    port,
    fetch(req) {
      const { pathname } = new URL(req.url);

      if (
        pathname === '/.well-known/agent.json' ||
        pathname === '/.well-known/ai-agent.json' ||
        pathname === '/ai-agent.json'
      ) {
        return Response.json(manifest);
      }

      if (pathname === '/') {
        return new Response('OK');
      }

      return new Response('Not Found', { status: 404 });
    },
  });

  console.log(`🤖 [${manifest.name}] → http://localhost:${port}`);
}

console.log('\n✅ Test agents listos. Ctrl+C para parar.\n');
