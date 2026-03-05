// ═══════════════════════════════════════════════════════════════════════════
//  HOMEPAGE EXAMPLE TESTS - DEMO TEST EXAMPLES
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra trang chủ homepage hoạt động đúng
//   - TITLE: Kiểm tra page title khớp expected value
//   - ACCESSIBILITY: Kiểm tra page elements có thể truy cập, hiển thị đúng
//   - ERROR_HANDLING: Kiểm tra error handling khi navigate thất bại
//   - SCREENSHOTS: Chụp screenshot để debug khi test fail

import { test, expect } from '@playwright/test';

/**
 * TEST SUITE: HOMEPAGE TESTS
 * Purpose: Kiểm tra trang homepage hoạt động đúng với các assertions cơ bản
 * Assertions: Title, visibility, content matching
 */
test.describe('Homepage Tests', () => {
  /**
   * TEST: VERIFY PAGE TITLE
   * Purpose: Kiểm tra page title có khớp regex pattern "Example Domain"
   * Error Handling: Nếu fail, chụp screenshot + add annotation
   * timeout: 30s chờ page load (prevent timeout nếu network chậm)
   */
  test('should have expected title', async ({ page }, testInfo) => {
    try {
      // Navigate tới homepage ("/"), chờ network idle (tất cả requests xong)
      // timeout 30s = max wait time
      await page.goto('/', { waitUntil: 'networkidle', timeout: 30000 });
      // Kiểm tra page title match regex /Example Domain/
      await expect(page).toHaveTitle(/Example Domain/);
    } catch (error) {
      // Nếu test fail, add error annotation để hiển thị trong report
      testInfo.annotations.push({
        type: 'error',
        description: `Navigation failed: ${error}`,
      });
      // Chụp screenshot tại error point (giúp debug)
      await page.screenshot({ path: `test-results/error-${testInfo.title}.png` });
      // Re-throw error để test mark as FAIL
      throw error;
    }
  });

  /**
   * TEST: VERIFY PAGE ACCESSIBILITY
   * Purpose: Kiểm tra page có thể truy cập được, elements hiển thị đúng
   * Checks:
   *   1. H1 heading visible (trang load thành công)
   *   2. H1 text chứa "Example Domain"
   * Best Practices: Meaningful error messages, explicit element retrieval
   */
  test('should verify page is accessible', async ({ page }) => {
    // Navigate tới homepage
    await page.goto('/');
    
    // Lấy h1 element locator
    const heading = await page.locator('h1');
    // Kiểm tra h1 visible (nếu hidden, test fail)
    await expect(heading).toBeVisible();
    // Lấy text content của h1 và kiểm tra chứa "Example Domain"
    expect(await heading.textContent()).toContain('Example Domain');
  });
});
