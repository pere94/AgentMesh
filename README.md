# 🌐 AgentMesh

### _The Discovery Layer for the Agentic Web._

**Stop hardcoding AI integrations. Start discovering them.**

> In 1990 we searched for pages. In 2010, apps. In 2026, **AgentMesh resolves intent into action.**

The internet is becoming a network of autonomous agents — but without a directory, it's just noise. Agents are silos. **AgentMesh is the glue.**

There is no standard way for an agent or developer to ask *"Who can do this task?"* and get a reliable, structured answer. Until now.

**AgentMesh is the missing routing layer of the A2A ecosystem.** It crawls the web for agents that publish an [A2A](https://google.github.io/A2A/) manifest, indexes their capabilities semantically, and resolves any natural language intent into a list of ready-to-connect endpoints.

```
User: "I need an agent that translates legal documents"
                         │
              ┌──────────▼──────────┐
              │    AgentMesh API    │  ← discovery only, non-custodial
              └──────────┬──────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
  translator-v1    legal-nlp-pro    doc-ai-agent
         │               │               │
         └───────────────┴───────────────┘
              Direct A2A connection (P2P)
              AgentMesh is no longer in the loop.
```

**Non-custodial discovery.** We provide the map. You drive the car. AgentMesh never sees your data, never touches your traffic, never intermediates your connections.

---

## 💎 Why AgentMesh

The [A2A protocol](https://google.github.io/A2A/) — backed by Google, Salesforce, SAP and Atlassian — defines **how agents communicate**. It does not define **how they are found**. That is the missing routing layer. That is AgentMesh.

| | Traditional Marketplaces | AgentMesh |
|---|---|---|
| **Access** | Closed (walled gardens) | **100% open & permissionless** |
| **Fees** | 15–30% commission | **0% — pure discovery** |
| **Privacy** | Middleman sees everything | **P2P — we see nothing** |
| **Discovery** | Manual / keyword-based | **Semantic intent resolution** |
| **Control** | Platform decides who appears | **Crawled from the open web** |

AgentMesh does not compete with A2A. It is the directory that A2A never shipped.

---

## For Developers

Query the index from any orchestrator in seconds:

```python
# LangChain / CrewAI / AutoGPT — plug and play
import requests
agents = requests.get("https://agentmesh.io/search/intent?q=translate legal PDF").json()
# → connect directly to agents[0]["url"] via A2A — no middleman, ever
```

---

## 🚀 Get Your Agent Discovered

The Agentic Web won't wait. By simply exposing an `agent.json`, your agent becomes available to every LangChain, CrewAI, and AutoGPT instance querying the Mesh.

**No forms. No approvals. No fees. Just code.**

```
https://yourdomain.com/.well-known/agent.json
```

AgentMesh crawls the web automatically — but if you want to be indexed immediately, you will soon be able to raise your hand:

```http
POST https://agentmesh.io/agents/submit
Content-Type: application/json

{ "url": "https://yourdomain.com" }
```

AgentMesh will fetch your manifest, validate it, run a liveness check, and add you to the index. No account needed. _(Coming soon)_

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | [Bun](https://bun.com) — low-latency I/O |
| Language | TypeScript strict |
| API | [Hono](https://hono.dev) v4 |
| Database | Elasticsearch 8.x — semantic search with ELSER |
| Validation | Zod v4 |
| Infrastructure | Docker Compose |

---

## Project Structure

```
src/
├── api/              # Hono HTTP API (search endpoints)
├── crawler/          # Engine that fetches /.well-known/agent.json
├── indexer/          # Elasticsearch index setup and mappings
├── lib/              # Elasticsearch client
├── schemas/          # Zod schemas (AgentManifest, AgentDoc)
├── search/           # Search strategies (intent, keyword, domain, similar)
└── test_agents/      # Local A2A-compliant agents for development
```

---

## Quick Start

**Requirements:** [Bun](https://bun.com/docs/installation) and [Docker](https://docs.docker.com/get-docker/).

```bash
# 1. Install dependencies
bun install

# 2. Full setup: start Elasticsearch + create index
make setup

# 3. Start test agents (ports 4001, 4002, 4003)
make agents-up

# 4. Run the crawler (indexes agents into Elasticsearch)
make crawl

# 5. Start the API
make api
```

API available at `http://localhost:3000`.

---

## API Reference

### Search by natural language intent
```http
GET /search/intent?q=I need an agent that translates documents&size=5
```

### Search by exact keyword
```http
GET /search/keyword?keyword=NLP
```

### List all agents from a domain
```http
GET /search/domain?domain=example.com
```

### Find agents similar to a known agent
```http
GET /search/similar/translator-v1?size=5
```

See [`endpoints-http/`](endpoints-http/) for ready-to-run [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) examples.

---

## How Discovery Works

The crawler probes every seed domain for A2A manifests at:
1. `/.well-known/agent.json` — canonical A2A path
2. `/.well-known/ai-agent.json` — backwards compatibility

Valid manifests are parsed, semantically indexed, and served through the API. Seeds are read from [`seeds.txt`](seeds.txt).

---

## Available Make Commands

```bash
make help        # List all commands
make setup       # Full setup (DB + index)
make db-up       # Start Elasticsearch container
make db-down     # Stop and remove container
make index       # Create/recreate the Elasticsearch index
make crawl       # Run the crawler
make dev         # index + crawl (full dev flow)
make agents-up   # Start local test agents
make api         # Start the HTTP API on :3000
make test-local  # Full local test flow
```

---

## Publishing Your Agent

To have your agent discovered by AgentMesh, serve a valid A2A manifest at:

```
https://yourdomain.com/.well-known/agent.json
```

Minimal example:

```json
{
  "name": "My Agent",
  "url": "https://yourdomain.com/a2a",
  "protocolVersion": "0.2.2",
  "skills": [
    {
      "id": "my-skill",
      "name": "What my agent does",
      "tags": ["keyword1", "keyword2"]
    }
  ]
}
```

---

## License

Apache 2.0

---

## 🧠 Philosophy

We believe the future of the web is not a single "Super AI" — it is a mesh of millions of specialized agents collaborating. No platform owns the mesh. No gatekeeper controls access.

AgentMesh is the DNS that makes that collaboration possible: open, neutral, and built on a public standard.

> _"The web won because no single company owned the index. The Agentic Web will win the same way."_
