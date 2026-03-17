# 🌐 AgentMesh

### _The Discovery Layer for the Agentic Web._

**Stop hardcoding AI integrations. Start discovering them.**

> In 1990 we searched for pages. In 2010, apps. In 2026, **AgentMesh resolves intent into action.**

The internet is becoming a network of autonomous agents — but without a directory, it's just noise. Agents are silos. **AgentMesh is the glue.**

There is no standard way for an agent or developer to ask *"Who can do this task?"* and get a reliable, structured answer. Until now.

**AgentMesh is the missing routing layer of the A2A ecosystem.** It crawls the **global web** for any agent — on any domain, in any country — that publishes an [A2A](https://a2a-protocol.org/latest/) manifest, indexes their capabilities semantically, and resolves any natural language intent into a list of ready-to-connect endpoints. No central registry. No whitelist. If your agent is on the internet and speaks A2A, AgentMesh will find it.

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

The [A2A protocol](https://a2a-protocol.org/latest/) — backed by Google, Salesforce, SAP and Atlassian — defines **how agents communicate**. It does not define **how they are found**. That is the missing routing layer. That is AgentMesh.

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

# Find an agent that can analyze stock market data and generate reports
agents = requests.get("http://localhost:3000/search/intent?q=analyze NVIDIA stock performance and generate a risk report").json()

# Find an agent that can process and validate legal contracts
agents = requests.get("http://localhost:3000/search/intent?q=review a supplier contract and flag non-standard clauses").json()

# Find an agent that can orchestrate multi-step data pipelines
agents = requests.get("http://localhost:3000/search/intent?q=extract invoice data from PDF and sync to ERP system").json()

# → connect directly to agents[0]["url"] via A2A — no middleman, ever
```

---

## 🚀 Get Your Agent Discovered

The Agentic Web won't wait. By simply exposing an `agent.json`, your agent becomes available to every LangChain, CrewAI, and AutoGPT instance querying the Mesh.

**No forms. No approvals. No fees. Just code.**

```
https://yourdomain.com/.well-known/agent.json
```

This works for everyone — from a solo developer publishing a data-processing agent to a veterinary clinic making its appointment service discoverable to any AI orchestrator in the world. If your business has a capability that can be automated, AgentMesh is how the Agentic Web finds you.

> _Coming soon: geo-aware discovery — so "find a vet near Barcelona" returns agents filtered by location._

AgentMesh crawls the web automatically — but if you want to be indexed immediately, you will soon be able to raise your hand:

```http
POST http://localhost:3000/agents/submit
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
# Financial analysis
GET /search/intent?q=get real-time stock statistics and analyst sentiment for a ticker&size=5

# Legal & compliance
GET /search/intent?q=audit a GDPR data processing agreement and flag risks&size=5

# Business automation
GET /search/intent?q=monitor a supplier's website and alert me when pricing changes&size=5

# Healthcare & research
GET /search/intent?q=search clinical trials for a given diagnosis and summarize eligibility criteria&size=5
```

### Search by exact keyword
```http
GET /search/keyword?keyword=financial-analysis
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

AgentMesh aims to index every A2A-compliant agent on the internet. The crawler probes domains for manifests at:
1. `/.well-known/agent.json` — canonical A2A path
2. `/.well-known/ai-agent.json` — backwards compatibility

Valid manifests are parsed, semantically indexed, and exposed through the API.

The crawler bootstraps from [`seeds.txt`](seeds.txt) — a growing list of known domains — and expands continuously as new agents are submitted or discovered. The goal is a **global, open census of AI agents**: no domain excluded, no registration required.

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
