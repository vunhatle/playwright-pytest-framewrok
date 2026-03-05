// ═══════════════════════════════════════════════════════════════════════════
//  UI GOOGLE SEARCH - KIỂM TRA GOOGLE SEARCH (DATA-DRIVEN & MULTI-LANGUAGE)
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra tính năng tìm kiếm Google
//   - SEARCH: Tìm kiếm query, hiển thị kết quả
//   - DATA-DRIVEN: Kiểm tra nhiều query khác nhau từ test data
//   - MULTI-LANGUAGE: Kiểm tra tìm kiếm với các ngôn ngữ khác nhau
//   - RESULT-VALIDATION: Kiểm tra kết quả trả về đúng
//   - PERFORMANCE: Kiểm tra tốc độ tìm kiếm, không có lỗi

import { test, expect } from '@fixtures/test-fixtures';
import { BasePage } from '@pages/base-page';

/**
 * GOOGLE SEARCH PAGE CLASS
 * Purpose: Chứa các methods để tương tác với trang Google Search
 * Extends: BasePage (có sẵn các method click, fill, getText, ...)
 */
class GoogleSearchPage extends BasePage {
  /**
   * TÌM KIẾM GOOGLE
   * Purpose: Thực hiện tìm kiếm với query được chỉ định
   * Parameters:
   *   - query: Từ khóa tìm kiếm (e.g., "Playwright automation")
   * Process:
   *   1. Chờ input search xuất hiện
   *   2. Điền query vào input
   *   3. Click nút "Google Search"
   *   4. Chờ trang load xong (network idle)
   */
  async searchFor(query: string): Promise<void> {
    // Chờ input search xuất hiện
    await this.waitForElement('textarea[aria-label="Search"]');
    // Điền query vào input search
    await this.fill('textarea[aria-label="Search"]', query);
    // Click nút Google Search
    await this.click('button[aria-label="Google Search"]');
    // Chờ trang load xong (network idle = không còn request nào)
    await this.waitForNetworkIdle();
  }

  /**
   * LẤY SỐ LƯỢNG KẾT QUẢ TÌM KIẾM
   * Purpose: Đếm số lượng kết quả tìm kiếm được trả về
   * Returns: number (e.g., 50 results)
   * Selector: 'div.g' = mỗi result block trên Google
   */
  async getResultCount(): Promise<number> {
    return this.getElementCount('div.g');
  }

  /**
   * LẤY DANH SÁCH TIÊU ĐỀ KẾT QUẢ
   * Purpose: Lấy toàn bộ tiêu đề (titles) của các kết quả tìm kiếm
   * Returns: string[] (array of titles)
   * Selector: 'h3' = tiêu đề mỗi result
   */
  async getResultTitles(): Promise<string[]> {
    return this.getAllText('h3');
  }
}

/**
 * TEST SUITE: GOOGLE SEARCH - DATA DRIVEN
 * Purpose: Kiểm tra tìm kiếm Google với nhiều query khác nhau (data-driven)
 * Kỹ thuật: Dùng loop để chạy test với từng query trong array
 * Data: searchQueries array chứa các test case với query + expected results
 */
test.describe('Google Search - Data Driven', () => {
  // Array chứa test data - mỗi object là 1 test case
  // Cấu trúc: query + expectedMinResults (số lượng kết quả tối thiểu)
  const searchQueries = [
    { query: 'Playwright automation', expectedMinResults: 1 },
    { query: 'TypeScript testing', expectedMinResults: 1 },
    { query: 'Web automation', expectedMinResults: 1 },
  ];

  // Chạy test cho từng query trong array (forEach = data-driven pattern)
  searchQueries.forEach((data) => {
    test(`Search for "${data.query}"`, async ({ page, envConfig }) => {
      // Khởi tạo SearchPage với Playwright page object
      const searchPage = new GoogleSearchPage(page);

      // Bước 1: Navigate tới Google homepage
      await searchPage.goto(envConfig.baseURL);

      // Bước 2: Thực hiện tìm kiếm với query từ test data
      await searchPage.searchFor(data.query);

      // Bước 3: Kiểm tra số lượng kết quả >= expectedMinResults
      const resultCount = await searchPage.getResultCount();
      expect(resultCount).toBeGreaterThanOrEqual(data.expectedMinResults);

      // Bước 4: Log danh sách tiêu đề kết quả (debug purpose)
      const titles = await searchPage.getResultTitles();
      console.log(`Found ${titles.length} results for "${data.query}"`);
    });
  });
});

/**
 * TEST SUITE: GOOGLE SEARCH - MULTI-LANGUAGE
 * Purpose: Kiểm tra tìm kiếm Google hoạt động đúng với các ngôn ngữ khác nhau
 * Context: i18n = internationalization (hỗ trợ đa ngôn ngữ)
 * Use Cases: Tìm kiếm bằng tiếng Anh, Việt, Trung, Nhật, ...
 */
test.describe('Google Search - Multi-Language', () => {
  /**
   * TEST: SEARCH WITH ENGLISH LANGUAGE
   * Purpose: Kiểm tra tìm kiếm tiếng Anh hoạt động đúng
   * Steps:
   *   1. Set language = 'en' (English)
   *   2. Thực hiện tìm kiếm "hello world"
   *   3. Kiểm tra kết quả > 0
   */
  test('Search with English language', async ({ page, envConfig, i18n }) => {
    // Set language = English
    i18n.setLanguage('en');
    // Khởi tạo GoogleSearchPage
    const searchPage = new GoogleSearchPage(page);

    // Navigate tới Google
    await searchPage.goto(envConfig.baseURL);
    // Tìm kiếm "hello world" bằng tiếng Anh
    await searchPage.searchFor('hello world');

    // Kiểm tra: kết quả phải > 0 (có kết quả trả về)
    const resultCount = await searchPage.getResultCount();
    expect(resultCount).toBeGreaterThan(0);
  });

  /**
   * TEST: SEARCH WITH VIETNAMESE LANGUAGE
   * Purpose: Kiểm tra tìm kiếm tiếng Việt hoạt động đúng
   * Steps:
   *   1. Set language = 'vi' (Vietnamese)
   *   2. Thực hiện tìm kiếm bằng tiếng Việt
   *   3. Kiểm tra kết quả > 0
   */
  test('Search with Vietnamese language', async ({ page, envConfig, i18n }) => {
    // Set language = Vietnamese
    i18n.setLanguage('vi');
    // Khởi tạo GoogleSearchPage
    const searchPage = new GoogleSearchPage(page);

    // Navigate tới Google
    await searchPage.goto(envConfig.baseURL);
    // Tìm kiếm "Playwright automation" bằng tiếng Việt
    await searchPage.searchFor('Playwright automation');

    // Kiểm tra: kết quả phải > 0 (có kết quả trả về)
    const resultCount = await searchPage.getResultCount();
    expect(resultCount).toBeGreaterThan(0);
  });
});

/**
 * TEST SUITE: GOOGLE SEARCH - CROSS-BROWSER
 * Purpose: Kiểm tra tìm kiếm Google hoạt động đúng trên các browser khác nhau
 * Browsers: Chromium, Firefox, WebKit (Playwright hỗ trợ 3 browser này)
 * Use Case: Đảm bảo UI/functionality work on all browsers
 */
test.describe('Google Search - Cross-Browser', () => {
  /**
   * TEST: SEARCH WORKS ON CHROMIUM
   * Purpose: Kiểm tra tìm kiếm Google hoạt động đúng trên Chromium browser
   * Browser: Chromium (Chrome, Edge base trên Chromium)
   */
  test('Search works on Chromium', async ({ page, envConfig }) => {
    // Khởi tạo GoogleSearchPage (page = Chromium browser page)
    const searchPage = new GoogleSearchPage(page);

    // Navigate tới Google
    await searchPage.goto(envConfig.baseURL);
    // Tìm kiếm "test automation" trên Chromium
    await searchPage.searchFor('test automation');

    // Kiểm tra: kết quả phải > 0 (search hoạt động đúng)
    const resultCount = await searchPage.getResultCount();
    expect(resultCount).toBeGreaterThan(0);
  });
});
