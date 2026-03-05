/**
 * Test Setup Utilities
 * Provides common setup/teardown functions for tests
 */

import { Page, TestInfo } from '@playwright/test';
import { logger } from './logger';

/**
 * Setup test environment
 */
export async function setupTestEnvironment(testInfo: TestInfo): Promise<void> {
  logger.info(`🚀 Starting test: ${testInfo.title}`);
  logger.info(`📁 File: ${testInfo.file}`);
  logger.info(`🔢 Line: ${testInfo.line}`);
}

/**
 * Cleanup test environment
 */
export async function cleanupTestEnvironment(
  testInfo: TestInfo,
  page?: Page | null
): Promise<void> {
  const duration = testInfo.duration;
  const status = testInfo.status;

  logger.info(`✅ Test ${status}: ${testInfo.title} (${duration}ms)`);

  // Capture screenshot on failure
  if (status === 'failed' && page) {
    try {
      await page.screenshot({ path: `test-results/failed-${testInfo.title.replace(/\s+/g, '-')}.png` });
      logger.error(`Screenshot saved: test-results/failed-${testInfo.title.replace(/\s+/g, '-')}.png`);
    } catch (error) {
      logger.warn(`Could not capture screenshot: ${error}`);
    }
  }

  // Log errors
  if (testInfo.errors && testInfo.errors.length > 0) {
    testInfo.errors.forEach((error, index) => {
      logger.error(`Error ${index + 1}: ${error.message}`);
    });
  }
}

/**
 * Wait for page to be ready
 */
export async function waitForPageReady(
  page: Page,
  timeout: number = 30000
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
  logger.debug('✓ Page network idle');
}

/**
 * Verify page title
 */
export async function verifyPageTitle(
  page: Page,
  expectedTitle: string | RegExp
): Promise<void> {
  const title = await page.title();
  const titleMatch =
    typeof expectedTitle === 'string'
      ? title === expectedTitle
      : expectedTitle.test(title);

  if (!titleMatch) {
    throw new Error(
      `Title mismatch: expected ${expectedTitle}, got ${title}`
    );
  }
  logger.debug(`✓ Page title verified: ${title}`);
}

/**
 * Verify page URL
 */
export async function verifyPageURL(
  page: Page,
  expectedURL: string | RegExp
): Promise<void> {
  const url = page.url();
  const urlMatch =
    typeof expectedURL === 'string'
      ? url === expectedURL
      : expectedURL.test(url);

  if (!urlMatch) {
    throw new Error(
      `URL mismatch: expected ${expectedURL}, got ${url}`
    );
  }
  logger.debug(`✓ Page URL verified: ${url}`);
}

/**
 * Safe element interaction with error handling
 */
export async function safeClick(
  page: Page,
  selector: string,
  timeout: number = 10000
): Promise<void> {
  try {
    await page.click(selector, { timeout });
    logger.debug(`✓ Clicked: ${selector}`);
  } catch (error) {
    logger.error(`Failed to click ${selector}: ${error}`);
    throw error;
  }
}

/**
 * Safe text fill with error handling
 */
export async function safeFill(
  page: Page,
  selector: string,
  text: string,
  timeout: number = 10000
): Promise<void> {
  try {
    await page.fill(selector, text, { timeout });
    logger.debug(`✓ Filled ${selector} with: ${text}`);
  } catch (error) {
    logger.error(`Failed to fill ${selector}: ${error}`);
    throw error;
  }
}

/**
 * Wait for element and get text
 */
export async function getElementText(
  page: Page,
  selector: string,
  timeout: number = 10000
): Promise<string> {
  try {
    await page.waitForSelector(selector, { timeout });
    const text = await page.textContent(selector);
    return text || '';
  } catch (error) {
    logger.error(`Failed to get text from ${selector}: ${error}`);
    throw error;
  }
}

/**
 * Verify element visibility
 */
export async function isElementVisible(
  page: Page,
  selector: string,
  timeout: number = 5000
): Promise<boolean> {
  try {
    await page.waitForSelector(selector, { timeout });
    return await page.isVisible(selector);
  } catch {
    return false;
  }
}

/**
 * Take screenshot with descriptive name
 */
export async function takeScreenshot(
  page: Page,
  name: string,
  folder: string = 'test-results/screenshots'
): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${folder}/${name}-${timestamp}.png`;
  
  try {
    await page.screenshot({ path: filename });
    logger.info(`📸 Screenshot saved: ${filename}`);
    return filename;
  } catch (error) {
    logger.error(`Failed to save screenshot: ${error}`);
    throw error;
  }
}

/**
 * Handle common popup dialogs
 */
export async function handleDialog(
  page: Page,
  action: 'accept' | 'dismiss' = 'accept'
): Promise<void> {
  page.once('dialog', async (dialog) => {
    logger.debug(`Dialog detected: ${dialog.type()} - ${dialog.message()}`);
    if (action === 'accept') {
      await dialog.accept();
    } else {
      await dialog.dismiss();
    }
  });
}

/**
 * Wait for navigation
 */
export async function waitForNavigation(
  page: Page,
  action: () => Promise<void>,
  timeout: number = 30000
): Promise<void> {
  await Promise.all([
    page.waitForNavigation({ timeout }),
    action(),
  ]);
  logger.debug('✓ Navigation completed');
}

/**
 * Get all console messages
 */
export async function getConsoleMessages(
  page: Page,
  action: () => Promise<void>
): Promise<{ type: string; text: string }[]> {
  const messages: { type: string; text: string }[] = [];

  page.on('console', (msg) => {
    messages.push({
      type: msg.type(),
      text: msg.text(),
    });
  });

  await action();

  page.removeAllListeners('console');
  return messages;
}

/**
 * Measure performance metric
 */
export async function measurePerformance(
  page: Page,
  metricName: string
): Promise<number> {
  const metric = await page.evaluate((name) => {
    const perfData = performance.getEntriesByName(name);
    if (perfData.length === 0) return -1;
    return (perfData[0] as any).duration;
  }, metricName);

  logger.debug(`⏱️ ${metricName}: ${metric}ms`);
  return metric;
}
