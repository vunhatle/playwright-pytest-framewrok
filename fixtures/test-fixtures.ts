import { test as base, expect } from '@playwright/test';
import { logger } from '../utils/logger';
import { getEnvironmentConfig } from '../config/environments';
import { initializePool, closePool } from '../config/database';
import I18n from '../config/i18n';

export interface TestFixtures {
  envConfig: ReturnType<typeof getEnvironmentConfig>;
  dbPool: Awaited<ReturnType<typeof initializePool>>;
  i18n: typeof I18n;
}

export const test = base.extend<TestFixtures>({
  envConfig: async ({}, use) => {
    const config = getEnvironmentConfig();
    logger.info('Loading environment config', { environment: config.name });
    await use(config);
  },

  dbPool: async ({ envConfig }, use) => {
    logger.info('Initializing database pool', {
      host: envConfig.dbHost,
      port: envConfig.dbPort,
      database: envConfig.dbName,
    });
    
    let pool: any;
    try {
      pool = await initializePool(envConfig);
      await use(pool);
    } catch (error) {
      logger.error('Database pool initialization error', error as Error);
      throw error;
    } finally {
      // ✅ Ensure cleanup even if test fails
      try {
        await closePool();
      } catch (cleanupError) {
        logger.warn('Error closing database pool', cleanupError as Error);
      }
    }
  },

  i18n: async ({}, use) => {
    const defaultLanguage = process.env.TEST_LANGUAGE || 'en';
    I18n.setLanguage(defaultLanguage);
    logger.info('Setting test language', { language: defaultLanguage });
    await use(I18n);
  },
});

// Global setup
test.beforeAll(async () => {
  logger.info('='.repeat(50));
  logger.info('Test Suite Started');
  logger.info(`Environment: ${process.env.NODE_ENV || 'dev'}`);
  logger.info('='.repeat(50));
});

// Global teardown
test.afterAll(async () => {
  const summary = logger.getSummary();
  logger.info('='.repeat(50));
  logger.info('Test Suite Completed');
  logger.info(`Log Summary: ${JSON.stringify(summary)}`);
  logger.info('='.repeat(50));
});

// Log test start
test.beforeEach(async (_, testInfo) => {
  logger.info(`Test started: ${testInfo.title}`);
});

// Log test result
test.afterEach(async (_, testInfo) => {
  const status = testInfo.status;
  const duration = testInfo.duration;
  
  logger.info(`Test ${status}: ${testInfo.title}`, {
    duration: `${duration}ms`,
    status,
  });

  if (status === 'failed' && testInfo.error) {
    logger.error(`Test failed: ${testInfo.title}`, testInfo.error as Error);
  }
});

export { expect };

