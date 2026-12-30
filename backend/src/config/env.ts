import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .default('postgresql://postgres:postgres@localhost:5432/zeylanro'),
  DB_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('dev-only-jwt-secret-change-in-production'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // Inquiries, Quotations & Rate Limiting
  DEFAULT_AGENCY_SLUG: z.string().min(1).default('zeylanro-travels'),
  INQUIRY_REFERENCE_PREFIX: z.string().min(2).max(10).default('ZR'),
  QUOTE_NUMBER_PREFIX: z.string().min(2).max(10).default('ZQ'),
  BOOKING_REFERENCE_PREFIX: z.string().min(2).max(10).default('ZB'),
  QUOTE_DEFAULT_VALID_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  INQUIRY_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(60000).default(900000),
  INQUIRY_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(50).default(5),
  CONTACT_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(60000).default(900000),
  CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(20).default(3),
  CONTACT_MIN_FILL_TIME_MS: z.coerce.number().int().min(0).max(30000).default(3000),
  REVIEW_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(60000).default(3600000),
  REVIEW_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(20).default(2),

  // Multi-Currency Analytics Normalization (Live API + .env Fallback)
  BASE_ANALYTICS_CURRENCY: z.enum(['USD', 'LKR', 'EUR', 'GBP']).default('USD'),
  EXCHANGE_RATE_API_URL: z.string().url().default('https://open.er-api.com/v6/latest/USD'),
  EXCHANGE_RATE_CACHE_TTL_MS: z.coerce.number().int().min(60000).default(21600000),
  EXCHANGE_RATE_LKR_PER_USD: z.coerce.number().positive().default(300),
  EXCHANGE_RATE_EUR_PER_USD: z.coerce.number().positive().default(0.92),
  EXCHANGE_RATE_GBP_PER_USD: z.coerce.number().positive().default(0.79),

  // Automated Email Notifications (Nodemailer SMTP)
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().default('ZEYLANRO Travels <hello@zeylanro.com>'),
  AGENCY_NOTIFICATION_EMAIL: z.string().email().default('hello@zeylanro.com'),

  // Email Queue, Retries & Cron Schedules
  EMAIL_CRON_SCHEDULE: z.string().min(5).default('*/2 * * * *'),
  ALERTS_CRON_SCHEDULE: z.string().min(5).default('0 */6 * * *'),
  TRIP_REMINDER_HOURS_BEFORE: z.coerce.number().int().min(1).max(168).default(48),
  EMAIL_MAX_RETRIES: z.coerce.number().int().min(1).max(10).default(3),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
