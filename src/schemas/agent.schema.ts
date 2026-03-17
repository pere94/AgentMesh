import { z } from 'zod';

export const A2ASkillSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  inputModes: z.array(z.string()).optional(),
  outputModes: z.array(z.string()).optional(),
});

export const A2ACapabilitiesSchema = z.object({
  pushNotifications: z.boolean().optional(),
  stateTransitionHistory: z.boolean().optional(),
  streaming: z.boolean().optional(),
});

/** Geolocalización opcional del agente (negocio físico o área de servicio) */
export const AgentLocationSchema = z.object({
  country: z.string().optional(),   // ISO 3166-1 alpha-2, e.g. 'ES'
  city: z.string().optional(),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
});

export type AgentLocation = z.infer<typeof AgentLocationSchema>;

/** Manifest A2A publicado por el agente en /.well-known/agent.json */
export const AgentManifestSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  url: z.string().url(),
  protocolVersion: z.string().optional(),
  version: z.string().optional(),
  skills: z.array(A2ASkillSchema).optional(),
  defaultInputModes: z.array(z.string()).optional(),
  defaultOutputModes: z.array(z.string()).optional(),
  capabilities: A2ACapabilitiesSchema.optional(),
  location: AgentLocationSchema.optional(), // campo extendido, no parte del core A2A
});

export type AgentManifest = z.infer<typeof AgentManifestSchema>;

/** Shape que se guarda en Elasticsearch (agent_id, domain, discovered_at añadidos por el crawler) */
export const AgentDocSchema = AgentManifestSchema.extend({
  agent_id: z.string(),
  domain: z.string(),
  discovered_at: z.string().datetime(),
});

export type AgentDoc = z.infer<typeof AgentDocSchema>;
