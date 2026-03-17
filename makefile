.PHONY: help setup db-up db-down db-logs index crawl dev agents-up agents-down test-local api

BUN := $(shell which bun 2>/dev/null || echo $(HOME)/.bun/bin/bun)

help:
	@echo ""
	@echo "  AgentMesh — Comandos disponibles"
	@echo ""
	@echo "  make setup      Instala Bun + dependencias + levanta DB + crea índice"
	@echo "  make db-up      Levanta el contenedor de Elasticsearch"
	@echo "  make db-down    Para y elimina el contenedor"
	@echo "  make db-logs    Muestra logs de Elasticsearch en tiempo real"
	@echo "  make index      Crea / recrea el índice 'agents' en Elasticsearch"
	@echo "  make crawl      Ejecuta el crawler y guarda resultados en ES"
	@echo "  make dev        index + crawl (flujo completo de desarrollo)"
	@echo "  make agents-up  Arranca los 3 agentes de prueba en :4001 :4002 :4003"
	@echo "  make agents-down Para los agentes de prueba"
	@echo "  make test-local  Flujo completo de prueba (agents-up + dev + agents-down)"
	@echo "  make api         Arranca la API HTTP (Hono) en :3000"
	@echo ""

setup:
	./setup.sh

db-up:
	docker compose up -d agentmesh-db

db-down:
	docker compose down

db-logs:
	docker compose logs -f agentmesh-db

index:
	$(BUN) run src/indexer/setup.ts

crawl:
	$(BUN) run src/crawler/main.ts

dev: index crawl

agents-up:
	$(BUN) run src/test_agents/serve.ts & echo $$! > .agents.pid && sleep 1 && echo "🤖 Test agents listos en :4001 :4002 :4003"

agents-down:
	@test -f .agents.pid && kill $$(cat .agents.pid) 2>/dev/null; rm -f .agents.pid; echo "✅ Test agents parados"

# Flujo completo: levanta agentes → recrea índice + crawl → para agentes
test-local: agents-up
	$(MAKE) dev
	$(MAKE) agents-down

api:
	$(BUN) run index.ts
