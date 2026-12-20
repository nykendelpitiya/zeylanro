import { z } from 'zod';

export const healthStatusSchema = z.object({
  service: z.literal('zeylanro-api'),
  environment: z.enum(['development', 'production', 'test']),
  database: z.enum(['connected', 'disconnected']),
  serverTime: z.string().nullable(),
});

export type HealthStatus = z.infer<typeof healthStatusSchema>;
