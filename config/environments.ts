export interface EnvironmentConfig {
  name: string;
  baseURL: string;
  apiBaseURL: string;
  dbHost: string;
  dbPort: number;
  dbUser: string;
  dbPassword: string;
  dbName: string;
  dbPool: {
    max: number;
    min: number;
    acquireTimeoutMillis: number;
    idleTimeoutMillis: number;
  };
  timeout: number;
  retries: number;
  headless: boolean;
  debug: boolean;
}

const environments: Record<string, EnvironmentConfig> = {
  dev: {
    name: 'development',
    baseURL: 'http://localhost:3000',
    apiBaseURL: 'http://localhost:3001',
    dbHost: 'localhost',
    dbPort: 3306,
    dbUser: 'dev_user',
    dbPassword: 'dev_password',
    dbName: 'test_db_dev',
    dbPool: {
      max: 10,
      min: 2,
      acquireTimeoutMillis: 30000,
      idleTimeoutMillis: 30000,
    },
    timeout: 30000,
    retries: 1,
    headless: false,
    debug: true,
  },
  staging: {
    name: 'staging',
    baseURL: 'https://staging.example.com',
    apiBaseURL: 'https://api-staging.example.com',
    dbHost: 'staging-db.example.com',
    dbPort: 3306,
    dbUser: 'staging_user',
    dbPassword: process.env.STAGING_DB_PASSWORD || 'staging_password',
    dbName: 'test_db_staging',
    dbPool: {
      max: 20,
      min: 5,
      acquireTimeoutMillis: 30000,
      idleTimeoutMillis: 30000,
    },
    timeout: 30000,
    retries: 2,
    headless: true,
    debug: false,
  },
  prod: {
    name: 'production',
    baseURL: 'https://example.com',
    apiBaseURL: 'https://api.example.com',
    dbHost: 'prod-db.example.com',
    dbPort: 3306,
    dbUser: 'prod_user',
    dbPassword: process.env.PROD_DB_PASSWORD || 'prod_password',
    dbName: 'test_db_prod',
    dbPool: {
      max: 30,
      min: 10,
      acquireTimeoutMillis: 30000,
      idleTimeoutMillis: 60000,
    },
    timeout: 40000,
    retries: 3,
    headless: true,
    debug: false,
  },
};

export function getEnvironmentConfig(env?: string): EnvironmentConfig {
  const environment = env || process.env.NODE_ENV || 'dev';
  const config = environments[environment];
  
  if (!config) {
    throw new Error(
      `Unknown environment: ${environment}. Available: ${Object.keys(environments).join(', ')}`
    );
  }
  
  return config;
}

export default environments;
