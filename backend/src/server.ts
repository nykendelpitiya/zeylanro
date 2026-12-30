import { createApp } from './app';
import { env } from './config/env';
import { pool } from './config/db';
import { startEmailScheduler, stopEmailScheduler } from './jobs/email-scheduler.job';
import { logger } from './utils/logger';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info('ZEYLANRO API server started', {
    port: env.PORT,
    environment: env.NODE_ENV,
  });
  startEmailScheduler();
});

async function shutdown(signal: string): Promise<void> {
  logger.info('Shutdown signal received', { signal });
  stopEmailScheduler();
  server.close(async () => {
    await pool.end();
    logger.info('PostgreSQL connection pool closed');
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
