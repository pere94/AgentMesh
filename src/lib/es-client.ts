import { Client, HttpConnection } from '@elastic/elasticsearch';
import dotenv from 'dotenv';

dotenv.config();

export const esClient = new Client({
  node: process.env.ELASTIC_URL ?? 'http://localhost:9200',
  Connection: HttpConnection,
});

export const AGENTS_INDEX = 'agents';
