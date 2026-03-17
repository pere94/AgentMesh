import dotenv from 'dotenv';
import app from './src/api/index.ts';

dotenv.config();

const PORT = Number(process.env.API_PORT ?? 3000);

Bun.serve({
  port: PORT,
  fetch: app.fetch,
});

console.log(`🚀 AgentMesh API corriendo en http://localhost:${PORT}`);
