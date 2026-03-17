---
description: Reglas para crear y mantener archivos .http de prueba de endpoints (extensión REST Client de VS Code).
applyTo: "**/*.http"
---

# Convenciones para archivos `.http` — AgentMesh

Los archivos `.http` se usan con la extensión **REST Client** de VS Code (`humao.rest-client`).
Se guardan en `endpoints-http/` y nombran con el patrón `<recurso>.endpoint.http`.

---

## Estructura de un archivo `.http`

```
# <Título descriptivo del grupo de requests>

### <Nombre del request>
<MÉTODO> <URL>
[Cabeceras]

[Body JSON]

### <Siguiente request>
...
```

### Reglas obligatorias

- Separar **cada request** con `###` seguido de un nombre descriptivo. Sin `###` la extensión no muestra el botón "Send Request".
- El **comentario de cabecera** del archivo va con `#` simple (nunca `(# ... )`).
- Los **comentarios inline** también usan `#` simple, siempre en línea propia, nunca pegados al método.
- Dejar **una línea en blanco** entre las cabeceras HTTP y el body.
- Dejar **una línea en blanco** entre el cierre del body `}` y el siguiente `###`.

---

## Variables de entorno

Usar un archivo `endpoints-http/http-client.env.json` para centralizar hosts y tokens:

```json
{
  "dev": {
    "elastic": "http://localhost:9200",
    "api": "http://localhost:3000"
  }
}
```

Referenciar con `{{elastic}}` en los requests:

```
### Check cluster health
GET {{elastic}}/_cluster/health?pretty
```

Activar el entorno con "REST Client: Switch Environment" en la paleta de comandos.

---

## Orden recomendado de requests por archivo

1. Comprobación de conectividad / health
2. Operaciones de lectura (GET)
3. Operaciones de escritura / indexación (POST/PUT)
4. Búsquedas / queries
5. Borrado (DELETE) — al final para no romper los anteriores

---

## Ejemplo mínimo correcto

```http
# Elasticsearch — AgentMesh

### Health del cluster
GET {{elastic}}/_cluster/health?pretty

### Listar índices
GET {{elastic}}/_cat/indices?v

### Indexar documento de prueba
POST {{elastic}}/agents/_doc?refresh
Content-Type: application/json

{
  "agent_id": "test-1",
  "domain": "example",
  "discovered_at": "2026-03-17T00:00:00Z"
}

### Buscar por agent_id
GET {{elastic}}/agents/_search?pretty
Content-Type: application/json

{
  "query": { "match": { "agent_id": "test-1" } }
}
```

---

## Lo que NO hacer

- No usar `(# ...)` como comentario — no es sintaxis válida de REST Client.
- No omitir `###` entre requests — sin separador la extensión los fusiona.
- No hardcodear URLs base — usar siempre variables de entorno.
- No mezclar requests de servicios distintos (Elasticsearch, API Hono) en el mismo archivo.
