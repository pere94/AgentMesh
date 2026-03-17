import { Hono } from 'hono';
import { search } from './search.route.ts';

const app = new Hono();

app.route('/search', search);

app.get('/', (c) => c.json({ service: 'AgentMesh API', version: '0.1.0' }));

export default app;
