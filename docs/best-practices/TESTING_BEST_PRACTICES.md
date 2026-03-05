# ✅ Testing Best Practices Guide

**Phiên bản**: 1.0.0  
**Ngày cập nhật**: 20/01/2026  
**Framework**: Playwright Automation v1.0.0

---

## 📋 Mục Lục

1. [Error Handling Patterns](#1-error-handling-patterns)
2. [Test Isolation](#2-test-isolation)
3. [Performance Optimization](#3-performance-optimization)
4. [Debugging Techniques](#4-debugging-techniques)
5. [Test Organization](#5-test-organization)
6. [Assertions Best Practices](#6-assertions-best-practices)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Code Examples](#8-code-examples)

---

## 1. Error Handling Patterns

### ✅ Do: Comprehensive Error Handling

```typescript
// ✅ GOOD: Try-catch with context
test('should login successfully', async ({ page, testInfo }) => {
  try {
    await page.goto('https://example.com/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
  } catch (error) {
    testInfo.annotations.push({
      type: 'navigation_error',
      description: `Failed to navigate: ${error}`,
    });
    await page.screenshot({ path: `error-${testInfo.title}.png` });
    throw error;
  }
});
```

### ❌ Don't: Bare Throws

```typescript
// ❌ BAD: No error context
test('should login', async ({ page }) => {
  await page.goto('https://example.com/login');  // Will fail silently if network error
  await page.click('button[type="submit"]');
});
```

### ✅ Do: Smart Retries for Flaky Tests

```typescript
// ✅ GOOD: Use smartRetry for unstable operations
import { smartRetry } from '../utils/smart-retry';

test('should handle network flakiness', async ({ page }) => {
  await smartRetry(
    () => page.goto('https://example.com'),
    {
      maxRetries: 3,
      initialDelayMs: 1000,
      shouldRetry: (error) => error.message.includes('net::ERR'),
    }
  );
});
```

---

## 2. Test Isolation

### ✅ Do: Clean Database Before Each Test

```typescript
// ✅ GOOD: Database reset ensures test isolation
test.beforeEach(async ({ dbPool }) => {
  // Clear test data
  await dbPool.query('DELETE FROM users WHERE email LIKE ?', ['test-%']);
  await dbPool.query('DELETE FROM orders WHERE user_id IN (SELECT id FROM users WHERE email LIKE ?)', ['test-%']);
});

test('should create new user', async ({ dbPool }) => {
  const result = await dbPool.query(
    'INSERT INTO users (email, name) VALUES (?, ?)',
    ['test-user@example.com', 'Test User']
  );
  expect(result.insertId).toBeGreaterThan(0);
});
```

### ❌ Don't: Share State Between Tests

```typescript
// ❌ BAD: Tests depend on execution order
let globalUserId: number;

test('create user', async ({ dbPool }) => {
  const result = await dbPool.query('INSERT INTO users (email) VALUES (?)', ['test@example.com']);
  globalUserId = result.insertId;  // ❌ Global state!
});

test('update user', async ({ dbPool }) => {
  // ❌ This will fail if previous test didn't run
  await dbPool.query('UPDATE users SET name = ? WHERE id = ?', ['Updated', globalUserId]);
});
```

### ✅ Do: Use Fixtures for Setup

```typescript
// ✅ GOOD: Fixtures provide clean setup/teardown
test.beforeEach(async ({ page }) => {
  await page.goto('https://example.com');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  await page.waitForNavigation();
});

test('should see dashboard', async ({ page }) => {
  // User is already logged in
  await expect(page).toHaveURL(/.*dashboard/);
});

test.afterEach(async ({ page }) => {
  // Cleanup - always runs even if test fails
  await page.close();
});
```

---

## 3. Performance Optimization

### ✅ Do: Use Parallel Execution

```typescript
// ✅ GOOD: playwright.config.ts
export default defineConfig({
  fullyParallel: true,  // ✅ Enable parallel
  workers: 4,           // ✅ Use 4 workers
  // ...
});
```

### ✅ Do: Optimize Selectors

```typescript
// ✅ GOOD: Fast, specific selectors
await page.click('[data-testid="login-button"]');  // ✅ Fastest
await page.click('button#login');                   // ✅ Good
await page.click('button.btn-primary');             // ✅ Good
await page.click('div > div > form > button');       // ❌ Slow, too specific

// ✅ Use text matching for elements
await page.click('button:has-text("Login")');       // ✅ Clear intent
```

### ✅ Do: Smart Waits

```typescript
// ✅ GOOD: Wait for actual condition
await page.waitForSelector('button[type="submit"]:enabled', { timeout: 5000 });
await page.click('button[type="submit"]');

// ✅ Wait for network instead of hardcoding delay
await page.goto('https://example.com', { waitUntil: 'networkidle' });
```

### ❌ Don't: Hardcode Delays

```typescript
// ❌ BAD: Wastes time
import { setTimeout } from 'timers/promises';
await setTimeout(5000);  // ❌ Always waits 5 seconds
await page.click('button');
```

### ✅ Do: Cache Browser Context

```typescript
// ✅ GOOD: Reuse context between tests
let context: BrowserContext;

test.beforeAll(async ({ browser }) => {
  context = await browser.newContext();  // ✅ Create once
});

test('test 1', async () => {
  const page = await context.newPage();
  // use page
  await page.close();
});

test.afterAll(async () => {
  await context.close();  // ✅ Cleanup at end
});
```

---

## 4. Debugging Techniques

### ✅ Do: Use Debug Mode

```bash
# Start debug UI
npm run test:debug

# Or inline in test
test('debug test', async ({ page }) => {
  await page.pause();  // ✅ Pauses execution, opens debugger
});
```

### ✅ Do: Capture Evidence on Failure

```typescript
// ✅ GOOD: Screenshot + video on failure
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',  // ✅ Automatic screenshots
    video: 'retain-on-failure',      // ✅ Automatic videos
    trace: 'on-first-retry',         // ✅ Traces for debugging
  },
});

// View trace
npx playwright show-trace trace.zip
```

### ✅ Do: Detailed Logging

```typescript
// ✅ GOOD: Contextual logging
import { logger } from '../utils/logger';

test('should login', async ({ page }) => {
  logger.info('Navigation started', { url: 'https://example.com/login' });
  await page.goto('https://example.com/login');
  
  logger.debug('Entering email', { email: 'test@example.com' });
  await page.fill('input[name="email"]', 'test@example.com');
  
  logger.debug('Entering password');
  await page.fill('input[name="password"]', 'password123');
  
  logger.info('Clicking login button');
  await page.click('button[type="submit"]');
  
  logger.info('Waiting for navigation');
  await page.waitForNavigation();
});
```

---

## 5. Test Organization

### ✅ Do: Logical Test Groups

```typescript
// ✅ GOOD: Test.describe for organization
test.describe('Authentication', () => {
  test.describe('Login', () => {
    test('should login with valid credentials', async ({ page }) => { });
    test('should fail with invalid password', async ({ page }) => { });
    test('should fail with invalid email', async ({ page }) => { });
  });

  test.describe('Registration', () => {
    test('should register new user', async ({ page }) => { });
    test('should validate email format', async ({ page }) => { });
  });
});
```

### ✅ Do: Use Test Tags for Filtering

```typescript
// ✅ GOOD: Tags for filtering
test('quick login test', async ({ page }) => {
  // ...
});
test.skip('@slow @flaky', 'slow test', async ({ page }) => {  // ✅ Skip slow tests locally
  // ...
});

// Run only critical tests
npm test -- --grep @critical

// Skip flaky tests
npm test -- --grep "not @flaky"
```

### ✅ Do: Descriptive Test Names

```typescript
// ✅ GOOD: Clear, specific names
test('should display validation error when email format is invalid', async ({ page }) => { });
test('should submit form and redirect to confirmation page', async ({ page }) => { });
test('should handle 500 error gracefully', async ({ page }) => { });

// ❌ BAD: Vague names
test('email test', async ({ page }) => { });
test('form test', async ({ page }) => { });
```

---

## 6. Assertions Best Practices

### ✅ Do: Playwright Assertions

```typescript
// ✅ GOOD: Playwright assertions with auto-retry
await expect(page).toHaveTitle(/Dashboard/);
await expect(page).toHaveURL(/.*dashboard/);
await expect(locator).toBeVisible();
await expect(locator).toBeEnabled();
await expect(locator).toContainText('Welcome');
```

### ✅ Do: Meaningful Assertions

```typescript
// ✅ GOOD: Clear, specific assertions
const errorMessage = await page.locator('.error-message').textContent();
expect(errorMessage).toContain('Email is required');

// ✅ With helpful messages
expect(errorMessage).toContain('Email is required', {
  reason: 'User should see validation error for empty email',
});
```

### ❌ Don't: Vague Assertions

```typescript
// ❌ BAD: Not specific
expect(await page.content()).toContain('test');  // ❌ What test?

// ❌ BAD: Too broad
const allText = await page.locator('body').textContent();
expect(allText).toContain('success');
```

---

## 7. Common Pitfalls

### ❌ Pitfall 1: Racing Conditions

```typescript
// ❌ BAD: Race condition
test('should update after click', async ({ page }) => {
  await page.click('button');
  const text = await page.locator('.result').textContent();  // ❌ May run before update
  expect(text).toContain('Updated');
});

// ✅ GOOD: Wait for update
test('should update after click', async ({ page }) => {
  await page.click('button');
  await page.locator('.result').waitFor({ state: 'visible' });  // ✅ Wait for update
  const text = await page.locator('.result').textContent();
  expect(text).toContain('Updated');
});
```

### ❌ Pitfall 2: Timeouts Too Short

```typescript
// ❌ BAD: Too short timeout
await page.click('button', { timeout: 100 });  // ❌ Will fail often

// ✅ GOOD: Reasonable timeout
await page.click('button', { timeout: 10000 });  // ✅ 10 seconds
```

### ❌ Pitfall 3: Not Handling Popups

```typescript
// ❌ BAD: No dialog handling
test('should logout', async ({ page }) => {
  await page.click('a[href="/logout"]');  // ❌ If confirmation dialog appears, test fails
});

// ✅ GOOD: Handle dialogs
test('should logout', async ({ page }) => {
  page.once('dialog', (dialog) => dialog.accept());  // ✅ Auto-accept dialogs
  await page.click('a[href="/logout"]');
});
```

### ❌ Pitfall 4: Assuming DOM Elements Are Unique

```typescript
// ❌ BAD: Assuming uniqueness
await page.click('button');  // ❌ What if multiple buttons?

// ✅ GOOD: Be specific
await page.click('button[data-testid="submit"]');
await page.click('button:has-text("Submit")');
await page.click('form#login button[type="submit"]');
```

---

## 8. Code Examples

### Example 1: Complete Test with Best Practices

```typescript
import { test, expect } from '@playwright/test';
import { logger } from '../utils/logger';
import { setupTestEnvironment, cleanupTestEnvironment } from '../utils/test-setup-utils';

test.describe('User Login @smoke @critical', () => {
  test.beforeEach(async ({ page, testInfo }) => {
    await setupTestEnvironment(testInfo);
    await page.goto('https://example.com/login');
  });

  test('should login with valid credentials', async ({ page, testInfo }) => {
    try {
      // Arrange
      const testEmail = 'test@example.com';
      const testPassword = 'SecurePass123!';

      logger.info('Starting login test', { email: testEmail });

      // Act
      await page.fill('input[data-testid="email"]', testEmail);
      await page.fill('input[data-testid="password"]', testPassword);
      
      await Promise.all([
        page.waitForNavigation(),
        page.click('button[data-testid="login-button"]'),
      ]);

      // Assert
      await expect(page).toHaveURL(/.*dashboard/);
      
      const welcomeMessage = await page.locator('.welcome-message').textContent();
      expect(welcomeMessage).toContain('Welcome');

      logger.info('✅ Login test passed');
    } catch (error) {
      logger.error('❌ Login test failed', error as Error);
      throw error;
    } finally {
      await cleanupTestEnvironment(testInfo, page);
    }
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });
});
```

### Example 2: Data-Driven Test

```typescript
// ✅ GOOD: Parameterized test
test.describe('Login Validation', () => {
  const testCases = [
    { email: 'invalid-email', password: 'pass123', shouldSucceed: false, error: 'Invalid email' },
    { email: 'test@example.com', password: '', shouldSucceed: false, error: 'Password required' },
    { email: '', password: 'pass123', shouldSucceed: false, error: 'Email required' },
    { email: 'valid@example.com', password: 'ValidPass123!', shouldSucceed: true },
  ];

  testCases.forEach(({ email, password, shouldSucceed, error }) => {
    test(`should ${shouldSucceed ? 'login' : 'fail login'} with email="${email}"`, async ({ page }) => {
      await page.fill('input[name="email"]', email);
      await page.fill('input[name="password"]', password);
      await page.click('button[type="submit"]');

      if (shouldSucceed) {
        await expect(page).toHaveURL(/.*dashboard/);
      } else {
        await expect(page.locator('.error-message')).toContainText(error);
      }
    });
  });
});
```

---

## 📚 Related Documentation

- [IMPROVEMENT_ROADMAP.md](IMPROVEMENT_ROADMAP.md) - Framework improvements
- [HUONG_DAN_TOAN_BOA.md](HUONG_DAN_TOAN_BOA.md) - Complete guide (Vietnamese)
- [CI_CD_TEST_SUITES_GUIDE.md](CI_CD_TEST_SUITES_GUIDE.md) - CI/CD integration

---

**Tác giả**: Automation Team  
**Phiên bản**: 1.0.0  
**Cập nhật**: 20/01/2026
