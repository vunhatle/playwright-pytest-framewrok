import { expect as baseExpect } from '@playwright/test';
import { logger } from '../utils/logger';

export const expect = baseExpect.extend({
  /**
   * Custom assertion: element has exact text
   */
  async toHaveExactText(locator: any, expected: string) {
    const actual = await locator.textContent();
    const pass = actual?.trim() === expected.trim();

    return {
      message: () => `Expected text "${expected}" but got "${actual}"`,
      pass,
    };
  },

  /**
   * Custom assertion: element is in viewport
   */
  async toBeInViewport(locator: any) {
    const isVisible = await locator.evaluate((el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= window.innerHeight &&
        rect.right <= window.innerWidth
      );
    });

    return {
      message: () => `Element is ${isVisible ? '' : 'not '}in viewport`,
      pass: isVisible,
    };
  },

  /**
   * Custom assertion: element has attribute with value
   */
  async toHaveAttributeWithValue(locator: any, attribute: string, value: string) {
    const actual = await locator.getAttribute(attribute);
    const pass = actual === value;

    return {
      message: () => `Expected attribute ${attribute} to be "${value}" but got "${actual}"`,
      pass,
    };
  },

  /**
   * Custom assertion: element count matches
   */
  async toHaveCount(locator: any, expected: number) {
    const count = await locator.count();
    const pass = count === expected;

    return {
      message: () => `Expected ${expected} elements but found ${count}`,
      pass,
    };
  },

  /**
   * Custom assertion: page has no console errors
   */
  async toHaveNoConsoleErrors(page: any) {
    const errors: string[] = [];
    
    page.on('console', (msg: any) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    return {
      message: () => `Page has console errors: ${errors.join(', ')}`,
      pass: errors.length === 0,
    };
  },

  /**
   * Custom assertion: response status is between range
   */
  async toHaveStatusInRange(response: any, min: number, max: number) {
    const status = response.status();
    const pass = status >= min && status <= max;

    return {
      message: () => `Expected status between ${min}-${max} but got ${status}`,
      pass,
    };
  },
});

/**
 * Log assertion
 */
export function logAssertion(name: string, passed: boolean, details?: Record<string, any>): void {
  logger.info(`Assertion: ${name} - ${passed ? 'PASSED' : 'FAILED'}`, details);
}
