// ═══════════════════════════════════════════════════════════════════════════
//  BASE PAGE OBJECT - METHODS CHUNG CHO CÁC PAGE OBJECTS
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Base class chứa common methods dùng trong tất cả page objects
//   - Navigation: goto, getCurrentUrl, waitForUrl
//   - Interaction: click, fill, type, select
//   - Retrieval: getText, getValue, getAttribute
//   - Verification: isVisible, isEnabled, isChecked
//   - Wait: waitForElement, waitForElementToDisappear

import { Page } from '@playwright/test';

/**
 * BASE PAGE OBJECT CLASS
 * Purpose: Centralize common Playwright page methods
 * Usage: Extend this class cho mỗi page (LoginPage, UserPage, etc)
 * Benefits: DRY code, reusable methods, maintainable selectors
 */
export abstract class BasePage {
  // Constructor: Inject Playwright's Page object
  constructor(public page: Page) {}

  /**
   * NAVIGATE - Đi tới URL
   * Usage: await page.goto('https://example.com');
   */
  async goto(url: string): Promise<void> {
    // Playwright navigate (wait for page load)
    await this.page.goto(url);
  }

  /**
   * GET CURRENT URL - Lấy URL hiện tại
   * Returns: string (e.g., "https://example.com/users")
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * WAIT FOR URL - Chờ URL khớp pattern
   * Usage: await page.waitForUrl('/login'); // Navigate tới login page
   */
  async waitForUrl(pattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(pattern);
  }

  /**
   * CLICK - Click element
   * Selector: CSS selector (e.g., 'button#submit', '[data-test="btn"]')
   */
  async click(selector: string): Promise<void> {
    // Playwright auto-waits for element, then clicks
    await this.page.click(selector);
  }

  /**
   * TYPE TEXT - Gõ text vào field (character by character)
   * Parameters:
   *   - selector: Field selector
   *   - text: Text để gõ
   *   - delay: Delay between characters (milliseconds, default 0)
   * Usage: await page.type('input[name="email"]', 'user@example.com', 100);
   */
  async type(selector: string, text: string, delay?: number): Promise<void> {
    // Clear field trước (fill with empty string)
    await this.page.fill(selector, '');
    // Type text character by character (slow typing, like human)
    await this.page.type(selector, text, { delay });
  }

  /**
   * FILL - Set value của form field (immediate, không slow)
   * Usage: await page.fill('input[name="email"]', 'user@example.com');
   */
  async fill(selector: string, value: string): Promise<void> {
    // Clear + set value immediately (không character by character)
    await this.page.fill(selector, value);
  }

  /**
   * GET TEXT - Lấy text content của element
   * Returns: string (e.g., "Login to continue")
   * Usage: const text = await page.getText('h1');
   */
  async getText(selector: string): Promise<string> {
    // Get textContent, fallback empty string nếu null
    return (await this.page.textContent(selector)) || '';
  }

  /**
   * GET VALUE - Lấy value của input field
   * Returns: string (e.g., "user@example.com" from input)
   * Usage: const email = await page.getValue('input[name="email"]');
   */
  async getValue(selector: string): Promise<string> {
    // Get input value, fallback empty string nếu null
    return (await this.page.inputValue(selector)) || '';
  }

  /**
   * IS VISIBLE - Kiểm tra element có nhìn thấy không
   * Returns: boolean (true = visible, false = hidden)
   * Usage: const isVisible = await page.isVisible('button#submit');
   */
  async isVisible(selector: string): Promise<boolean> {
    return this.page.isVisible(selector);
  }

  /**
   * IS ENABLED - Kiểm tra element có enable không (e.g., button not disabled)
   * Returns: boolean (true = enabled, false = disabled)
   * Usage: const isEnabled = await page.isEnabled('button#submit');
   */
  async isEnabled(selector: string): Promise<boolean> {
    return this.page.isEnabled(selector);
  }


  /**
   * IS CHECKED - Kiểm tra checkbox/radio được check không
   * Returns: boolean (true = checked, false = unchecked)
   * Usage: const isChecked = await page.isChecked('input[name="agree"]');
   */
  async isChecked(selector: string): Promise<boolean> {
    return this.page.isChecked(selector);
  }

  /**
   * WAIT FOR ELEMENT - Chờ element xuất hiện (visible)
   * Parameters:
   *   - selector: CSS selector
   *   - timeout: Max wait time (milliseconds, default 30s)
   * Usage: await page.waitForElement('button#submit');
   */
  async waitForElement(selector: string, timeout?: number): Promise<void> {
    // Wait for selector visible (state = 'visible')
    await this.page.waitForSelector(selector, { state: 'visible', timeout });
  }

  /**
   * WAIT FOR ELEMENT HIDDEN - Chờ element ẩn (hidden)
   * Usage: await page.waitForElementHidden('[role="dialog"]'); // Chờ modal đóng
   */
  async waitForElementHidden(selector: string, timeout?: number): Promise<void> {
    // Wait for selector hidden (state = 'hidden')
    await this.page.waitForSelector(selector, { state: 'hidden', timeout });
  }

  /**
   * GET ALL TEXT - Lấy text của tất cả elements khớp selector
   * Returns: string[] (array of text contents)
   * Usage: const items = await page.getAllText('li.item'); // Get all list items
   */
  async getAllText(selector: string): Promise<string[]> {
    // Get text content của tất cả locators
    return this.page.locator(selector).allTextContents();
  }

  /**
   * GET ELEMENT COUNT - Đếm số lượng elements khớp selector
   * Returns: number (e.g., 5 table rows)
   * Usage: const count = await page.getElementCount('tr.data');
   */
  async getElementCount(selector: string): Promise<number> {
    // Count number of locators
    return this.page.locator(selector).count();
  }

  /**
   * SELECT OPTION - Select option từ dropdown (<select> tag)
   * Parameters:
   *   - selector: <select> element selector
   *   - value: Option value để select
   * Usage: await page.selectOption('select[name="country"]', 'US');
   */
  async selectOption(selector: string, value: string): Promise<void> {
    // Playwright selectOption (set value của <select> element)
    await this.page.selectOption(selector, value);
  }

  /**
   * Check checkbox
   */
  async check(selector: string): Promise<void> {
    await this.page.check(selector);
  }

  /**
   * Uncheck checkbox
   */
  async uncheck(selector: string): Promise<void> {
    await this.page.uncheck(selector);
  }

  /**
   * Press key
   */
  async pressKey(key: string): Promise<void> {
    await this.page.press('body', key);
  }

  /**
   * Hover over element
   */
  async hover(selector: string): Promise<void> {
    await this.page.hover(selector);
  }

  /**
   * Scroll to element
   */
  async scrollToElement(selector: string): Promise<void> {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  /**
   * Take screenshot
   */
  async takeScreenshot(filename: string): Promise<void> {
    await this.page.screenshot({ path: `./test-results/${filename}.png` });
  }

  /**
   * Execute JavaScript
   */
  async evaluateScript<T>(script: string): Promise<T> {
    return this.page.evaluate(script);
  }

  /**
   * Wait for network idle
   */
  async waitForNetworkIdle(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Reload page
   */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Go back
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  /**
   * Get page title
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
