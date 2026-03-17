#!/bin/bash

# Configuración de colores para salida por terminal
GREEN='\033[0,32m'
BLUE='\033[0,34m'
RED='\033[0,31m'
NC='\033[0m'

echo -e "${BLUE}🚀 AgentMesh | Iniciando Setup de Infraestructura...${NC}"

# 1. Verificación e Instalación de Bun
if ! command -v bun &> /dev/null; then
    echo -e "${BLUE}📦 Bun no detectado. Instalando...${NC}"
    curl -fsSL https://bun.sh/install | bash
    export BUN_INSTALL="$HOME/.bun"
    export PATH="$BUN_INSTALL/bin:$PATH"
else
    echo -e "${GREEN}✅ Bun ya está operativo.${NC}"
fi

# 2. Instalación de dependencias del proyecto
echo -e "${BLUE}📥 Instalando dependencias de Node...${NC}"
bun install

# 3. Orquestación de Docker (Solo el servicio necesario)
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Error: Docker no está en ejecución. Por favor, arráncalo.${NC}"
    exit 1
fi

echo -e "${BLUE}🐳 Levantando contenedor específico: agentmesh-db...${NC}"
# Usamos el nombre del servicio definido en tu docker-compose.yml
docker compose up -d agentmesh-db

# 4. Wait-for-it: Esperar disponibilidad de Elasticsearch
echo -e "${BLUE}⏳ Esperando disponibilidad de la API de Elasticsearch...${NC}"
MAX_RETRIES=30
COUNT=0
until $(curl --output /dev/null --silent --head --fail http://localhost:9200); do
    printf '.'
    sleep 2
    COUNT=$((COUNT+1))
    if [ $COUNT -eq $MAX_RETRIES ]; then
        echo -e "${RED}\n❌ Tiempo de espera agotado. Revisa los logs de Docker.${NC}"
        exit 1
    fi
done
echo -e "\n${GREEN}✅ Base de datos lista.${NC}"

# 5. Configuración automática del Mapping
echo -e "${BLUE}🏗️  Ejecutando script de inicialización de índice (Mapping)...${NC}"
bun run src/indexer/setup.ts

# 6. Resumen de estado
echo -e "\n${GREEN}✨ ENTRENAMIENTO DE ENTORNO COMPLETADO${NC}"
echo -e "--------------------------------------------------------"
echo -e "📦 DB Status:  ${GREEN}Online (http://localhost:9200)${NC}"
echo -e "📂 Índice:     ${GREEN}'agents' configurado con éxito${NC}"
echo -e "🚀 Ejecución:  ${BLUE}bun run src/crawler/main.ts${NC}"
echo -e "--------------------------------------------------------"