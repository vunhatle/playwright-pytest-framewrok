import { defineConfig, devices } from '@playwright/test';
import { getEnvironmentConfig } from './config/environments';

const envConfig = getEnvironmentConfig();

export default defineConfig({
  testDir: './tests',
  timeout: envConfig.timeout,
  expect: { timeout: 5000 },
  fullyParallel: true,  // ✅ Enable full parallel execution
  retries: process.env.CI ? 2 : 1,  // ✅ More retries on CI
  workers: process.env.CI ? 1 : 4,  // ✅ 4 workers locally, 1 on CI
  reporter: [
    ['html', { outputFolder: 'html-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list'],
    ['github'],  // ✅ GitHub Actions integration
  ],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  use: {
    headless: envConfig.headless,
    baseURL: envConfig.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
    },
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 5'],
      },
    },
    {
      name: 'mobile-safari',
      use: {
        ...devices['iPhone 12'],
      },
    },
  ],
  webServer: undefined,  // ✅ No web server needed for tests
});
