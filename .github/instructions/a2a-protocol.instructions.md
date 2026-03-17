---
description: Reglas A2A para AgentMesh. Cargar en cualquier tarea que toque schemas, manifests, crawlers, test agents o search strategies.
applyTo: "**/*.ts"
---

# Protocolo A2A — Reglas obligatorias

AgentMesh descubre, indexa y expone agentes que siguen el protocolo **A2A (Agent-to-Agent)**. Todo el código que interactúe con manifests, schemas, crawlers o estrategias de búsqueda **debe respetar esta especificación**.

---

## Estructura canónica del manifest A2A

Un agente A2A-compliant publica su manifest en `/.well-known/agent.json`:

```json
{
  "name": "Nombre del agente",
  "description": "Descripción breve",
  "url": "https://ejemplo.com/a2a",
  "protocolVersion": "0.2.2",
  "version": "1.0.0",
  "skills": [
    {
      "id": "skill-id",
      "name": "Nombre de la habilidad",
      "description": "Descripción de la habilidad",
      "tags": ["tag1", "tag2"]
    }
  ],
  "defaultInputModes": ["text"],
  "defaultOutputModes": ["text"],
  "capabilities": {
    "pushNotifications": false,
    "stateTransitionHistory": false,
    "streaming": false
  }
}
```

---

## Reglas

### 1. Schemas Zod (`src/schemas/`)

- `AgentManifestSchema` modela la estructura A2A literal: campos `name`, `url`, `skills[]`, etc. a nivel raíz.
- `AgentDocSchema` **extiende** `AgentManifestSchema` añadiendo campos internos del indexador: `agent_id`, `domain`, `discovered_at`.
- **No** usar campos custom como `capability` o `connectivity` en lugar de los campos A2A estándar.
- Los campos **obligatorios** en el manifest son `name` y `url`.

### 2. Discovery / Crawler (`src/crawler/`)

- Probar siempre `/.well-known/agent.json` **primero** (path canónico A2A).
- Mantener `/.well-known/ai-agent.json` como segundo candidato (retrocompat).
- El `agent_id` se deriva del campo `name` del manifest: slug en minúsculas con `-` como separador (sin caracteres especiales).
- El `domain` se deriva del campo `url` del manifest.

### 3. Test agents (`src/test_agents/`)

- Cada agente de prueba debe servir un manifest A2A-válido con `name`, `url`, al menos un `skill` con `id`, `name` y `tags`.
- Exponer tanto `/.well-known/agent.json` (canónico) como `/.well-known/ai-agent.json` (retrocompat).
- El tipo de los manifests servidos es `AgentManifest`, no `AgentDoc`.

### 4. Elasticsearch mapping (`src/indexer/`)

- El mapping sigue la estructura A2A: `name`, `description`, `url`, `skills.*`…
- **No** crear ni mantener mapeos sobre campos obsoletos (`capability.*`, `connectivity.*`).
- `skills.tags` tiene sub-campo `.analyzed` de tipo `text` con `analyzer: 'spanish'` para búsqueda semántica.

### 5. Search strategies (`src/search/`)

- Las búsquedas referencian campos A2A: `name`, `description`, `skills.name`, `skills.tags.analyzed`.
- **No** referenciar campos legacy como `capability.name`, `capability.keywords` o `connectivity.*`.
