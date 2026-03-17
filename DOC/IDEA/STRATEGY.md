# 🧭 AgentMesh — Estrategia y Decisiones de Producto

> Documento de trabajo. Captura las decisiones estratégicas tomadas durante el diseño del producto.
> Fecha de inicio: 2026-03-17

---

## 1. El Modelo de Negocio Principal: Índice Puro (DNS Model)

**Decisión:** AgentMesh es un mecanismo de **descubrimiento**, no un intermediario de ejecución.

El flujo es:
```
Usuario → consulta AgentMesh → recibe lista de endpoints A2A
       → se conecta directamente al agente elegido
       → AgentMesh desaparece de la ecuación
```

Esto es equivalente a cómo funciona DNS:
- DNS no transporta tu tráfico web, solo resuelve dónde está el dominio.
- AgentMesh no ejecuta tareas, solo resuelve qué agente puede hacerlas.

**Por qué importa esta decisión:**
- Sin datos de usuario en tránsito → sin obligaciones GDPR de conversaciones.
- Sin intermediación activa → responsabilidad legal mínima (modelo motor de búsqueda).
- Los manifests indexados son datos públicos → sin problemas de privacidad.
- Escalabilidad: la conexión real es P2P entre usuario y agente.

---

## 2. Posicionamiento respecto al Protocolo A2A

**Decisión:** AgentMesh se alinea con el protocolo **A2A (Agent-to-Agent)** de Google/Linux Foundation como estándar de referencia.

**Razonamiento:**
- A2A tiene adopción corporativa desde el inicio: Google, Salesforce, SAP, Atlassian.
- Agentes construidos con LangGraph, ADK de Google y CrewAI 0.8+ soportan A2A nativamente.
- A2A define **cómo hablan** los agentes, pero **no define cómo se descubren**. Ese gap es exactamente AgentMesh.

**El encaje en el ecosistema:**
```
A2A spec          → define el protocolo y el formato del manifest
AgentMesh         → indexa quién implementa ese protocolo
                  → es la capa de discovery que A2A no tiene
```

AgentMesh no compite con A2A, lo complementa. Es el directorio de referencia del ecosistema A2A.

---

## 3. Modelo de Responsabilidad y Seguridad

### 3.1 Marco Legal
AgentMesh opera bajo el mismo marco que un motor de búsqueda o un registrador DNS:
- Indexa referencias (URLs/endpoints), no contenido ejecutable.
- No es responsable del comportamiento de los agentes indexados.
- Requiere un mecanismo de **takedown** activo antes de cualquier lanzamiento público.

### 3.2 Protecciones técnicas obligatorias (pre-lanzamiento)
1. **Healthcheck de liveness:** el crawler verifica que la URL del agente responde con un manifest A2A válido antes de indexar. Endpoints muertos o inválidos → no se indexan.
2. **Campo `verified`:** booleano en el índice. `false` por defecto, `true` solo si el healthcheck pasó. La API expone este campo en todos los resultados.
3. **Endpoint de takedown:** `POST /admin/takedown { agent_id }` — requisito mínimo legal.
4. **Sanitización de descriptions:** antes de pasarlas a cualquier LLM para matching, las descripciones de manifests externos se sanean para prevenir prompt injection.

### 3.3 Lo que NO se implementa (y por qué)
- **Staking/slashing on-chain:** añade responsabilidad como exchange, regulación cripto, y no elimina el riesgo real (un fraude rentable puede absorber el coste del stake). Además contradice el modelo de índice abierto.
- **Escrow de pagos:** convierte AgentMesh en marketplace intermediario, cambia el modelo legal completamente.
- **Ejecución de tareas:** rompe el DNS model y añade responsabilidad por resultados.

---

## 4. Estrategia de Go-to-Market: Resolver el Huevo y la Gallina

El problema clásico de todo protocolo nuevo: sin agentes no hay usuarios, sin usuarios no hay agentes.

### Fase 1 — Bootstrapping sin fricción
Crawlear fuentes públicas existentes que ya tienen agentes A2A o metadata compatible:
- Vertex AI Agent Builder (Google) — ya publica manifests A2A
- Hugging Face Spaces — API pública con metadata
- GitHub repos con topics `ai-agent`, `a2a-agent`, `langchain`
- GPT Store de OpenAI — catálogo público
- Composio, Zapier AI — catálogos de actions

Los `AgentDoc` generados a partir de estas fuentes llevan `verified: false` (perfil inferido, no autodeclarado).

**Resultado:** miles de agentes indexados desde el día 1 sin que nadie haga nada.

### Fase 2 — Claim your agent
Cuando un creador encuentra su agente con perfil incompleto/inferido, el CTA es:
> "Este agente fue indexado automáticamente. Publica `/.well-known/agent.json` para controlar tu descripción y aparecer como ✓ Verified."

Modelo idéntico a Google My Business: ya te pusimos en el mapa, ¿quieres tomar el control?

### Fase 3 — SDK para orquestadores
Un paquete npm y un paquete pip con una tool lista para LangChain, CrewAI y AutoGPT:
```python
# 5 líneas, adopción viral
@tool
def find_agent(intent: str) -> str:
    """Find an AI agent by natural language intent via AgentMesh"""
    r = requests.get(f"https://agentmesh.io/search/intent?q={intent}")
    return r.json()
```
La adopción es bottom-up: los usuarios de esos frameworks integran la tool en sus propios proyectos sin que el creador del framework haga nada.

---

## 5. Modelo de Monetización

Ordenado por viabilidad y tiempo al primer ingreso:

| Tier | Cuándo | Mecanismo |
|---|---|---|
| **Free API** | Desde el inicio | 10 req/día, captación de developers |
| **Pro API** | Mes 2-3 | 500 req/día + endpoints avanzados, Stripe + API keys |
| **Verified Badge** | Mes 4-6 | Cuota mensual para propietarios de agentes (control del perfil) |
| **Featured Placement** | Mes 4-6 | Posiciones patrocinadas en búsquedas, `"sponsored": true` en la respuesta |
| **Data/Insights B2B** | Mes 6+ | Tendencias de capacidades más buscadas, gaps de mercado |
| **Enterprise self-hosted** | Largo plazo | Licencia comercial para despliegue privado (bancos, seguros, gobiernos) |

El activo real no es el código sino el **dataset crawleado** — la API es el producto, el código es open source.

---

## 6. Decisión: Repo Público (Open Source)

**Decisión:** el repositorio es público con licencia MIT o Apache 2.0.

**Razones:**
- Credibilidad en la comunidad A2A: los developers no confían en directorios closed-source.
- Contribuciones externas gratuitas (crawlers de nuevas fuentes, bindings de lenguajes).
- Posicionamiento: "el índice abierto de agentes A2A" es más fuerte que uno privado.
- Defensivo: si es popular y open source, es políticamente más difícil que Google lance algo equivalente sin dañar su imagen en la comunidad.

**Qué se mantiene privado/protegido siempre:**
- Variables de entorno y API keys de producción (`.env`, nunca en el repo).
- La base de datos de producción (el dataset es el activo).
- Lógica de billing cuando se implemente.

**Modelo de referencia:** Hugging Face, Elasticsearch, Grafana — código libre, servicio gestionado de pago.

---

## 7. Por Qué Google No lo Hará (el Moat Real)

Google es signatario de A2A y tiene incentivo en que el protocolo se adopte masivamente. Un directorio neutral independiente que acelera esa adopción les beneficia.

Además:
- El negocio de Google es publicidad y Vertex AI. Un índice neutral de agentes de terceros canibaliza su control del ecosistema.
- El moat no es el código (trivial de replicar), es el **índice**, la **reputación como directorio de referencia**, y la **comunidad**.
- Si AgentMesh es popular y open source, copiarlo sería un movimiento de relaciones públicas muy negativo para Google en la comunidad de developers.

---

## 8. Store Web Público (Directorio de Agentes)

**Decisión:** sí se construye, pero después de tener contenido real.

### Por qué es necesario
- Convierte AgentMesh de **API invisible** a **marca reconocible**.
- Los creadores de agentes tienen una URL pública que compartir: `agentmesh.io/agent/translator-v1`.
- Habilita el flujo "Claim your agent" (ver sección 4) — necesita UI para funcionar.
- SEO: aparece cuando alguien busca "AI agents for NLP" o similar en Google.
- Cualquier persona (no solo developers) puede buscar agentes en lenguaje natural.

### Páginas mínimas (MVP)
```
/                    → buscador principal por intent (lenguaje natural)
/agents              → listado paginado con filtros por skill / dominio
/agent/:id           → perfil del agente (skills, endpoint, verified badge, last_checked)
/claim               → formulario para que el creador reclame su agente
```
Nada más en MVP: sin login, sin dashboard, solo lectura pública.

### Cuándo lanzarlo
**No antes de tener 500–1000 agentes reales verificados.** Un store vacío daña la primera impresión y es difícil revertir. El umbral mínimo es el que hace que la búsqueda por intent devuelva resultados útiles.

Orden correcto:
```
1. ✅ API funcional
2. ⬜ Crawler real + healthcheck + campo verified
3. ⬜ Primeros agentes A2A reales indexados (500-1000)
4. ⬜ Store web público         ← lanzar aquí
5. ⬜ "Claim your agent" flow
```

### Stack recomendado
Dado el stack actual (Bun + TypeScript), lo más coherente es:
- **Astro** (SSG/SSR, rendimiento máximo, consume la API directamente) — opción preferida.
- Alternativa MVP: una sola página HTML estática con `fetch` a la API (100 líneas, suficiente para validar).
- Sin React/Next: el Store es solo un cliente de lectura de la API, no necesita complejidad adicional.

---

## 9. Próximos Pasos Técnicos (pendientes)

- [ ] Campo `verified` + `last_checked` en `AgentDocSchema` y mapping de Elasticsearch
- [ ] Healthcheck de liveness en `src/crawler/engine.ts`
- [ ] Endpoint `POST /agents/submit` — registro activo por parte del creador del agente (push model)
- [ ] Endpoint `POST /admin/takedown` en la API
- [ ] Crawler de fuentes externas (HF Spaces, GitHub topics A2A)
- [ ] SDK mínimo npm + pip con tool para LangChain/CrewAI
- [ ] Store web público (Astro) — lanzar cuando haya 500+ agentes verificados
- [ ] Soporte de geolocalización en búsquedas (`geo_distance` en Elasticsearch)

---

## 10. Segmentos y Evolución del Discovery

### Quién publica agentes en AgentMesh
El segmento más natural y con menor fricción para publicar agentes son los **pequeños negocios y profesionales independientes** que tienen un servicio digitalizable:
- Clínicas veterinarias, dentistas, fisioterapeutas (gestión de citas)
- Despachos de abogados y gestorías (revisión de documentos, consultas)
- Agencias de marketing (generación de contenido, análisis)
- Talleres, fontaneros, electricistas (presupuestos, disponibilidad)

Estos negocios no tienen equipo de integración. Publicar un `agent.json` es su única forma de tener presencia en el ecosistema agentico sin depender de marketplaces cerrados con comisiones.

### Evolución del discovery por fases

**Fase 1 — Discovery por capacidad (implementado)**
```
"quiero un agente que gestione citas veterinarias"
→ lista de agentes con esa skill
```

**Fase 2 — Discovery por capacidad + contexto geográfico**
```
"quiero cita para mi perro en Barcelona"
→ agentes con skill: appointment-booking + domain: veterinary + geo: Barcelona ≤ 10km
```
Requiere: campo `location` en el manifest + mapping `geo_point` en Elasticsearch.

**Fase 3 — Discovery autónomo (orquestador)**
```
Otro agente hace la query a AgentMesh + elige el resultado
+ conecta directamente via A2A
→ el usuario nunca toca nada manualmente
```
Este es el endgame: AgentMesh como infraestructura invisible que alimenta orquestadores.
