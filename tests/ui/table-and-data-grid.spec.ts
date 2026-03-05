// ═══════════════════════════════════════════════════════════════════════
//  UI TABLE & DATA GRID - KIỂM TRA BẢNG DỮ LIỆU
// ═══════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra hiển thị, sắp xếp, lọc, phân trang bảng dữ liệu
//   - DISPLAY: Bảng render đúng, headers, dữ liệu hiển thị
//   - SORTING: Sắp xếp theo cột, ascending/descending, numeric sort
//   - FILTERING: Tìm kiếm, lọc theo nhiều cột, xóa filter
//   - PAGINATION: Điều hướng trang, hàng/trang, first/last page
//   - SELECTION: Chọn hàng, multi-select, checkbox
//   - EXPORT: Xuất CSV, Excel, PDF

import { test, expect } from '@fixtures/test-fixtures';
import { BasePage } from '@pages/base-page';

// Class TablePage: Chứa methods để tương tác với bảng
class TablePage extends BasePage {
  // Đếm số hàng trong bảng (bỏ qua header)
  async getTableRows(): Promise<number> {
    return this.getElementCount('table tbody tr');
  }

  // Lấy nội dung cell tại hàng và cột cụ thể
  async getTableCellText(row: number, column: number): Promise<string> {
    return this.getText(`table tbody tr:nth-child(${row}) td:nth-child(${column})`);
  }

  // Click vào header cột để sắp xếp
  async sortTableByColumn(columnHeader: string): Promise<void> {
    await this.click(`th:has-text("${columnHeader}")`);
  }

  // Điền filter value và press Enter
  async filterTableByValue(filterSelector: string, value: string): Promise<void> {
    await this.fill(filterSelector, value);
    await this.page.press(filterSelector, 'Enter');
  }

  // Lấy toàn bộ dữ liệu bảng dưới dạng array
  async getTableData(): Promise<any[]> {
    return this.page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      return Array.from(rows).map(row => {
        const cells = row.querySelectorAll('td');
        return Array.from(cells).map(cell => cell.textContent?.trim());
      });
    });
  }

  // Click vào hàng cụ thể
  async clickTableRow(rowIndex: number): Promise<void> {
    await this.click(`table tbody tr:nth-child(${rowIndex})`);
  }

  // Lấy danh sách headers
  async getTableHeaders(): Promise<string[]> {
    return this.getAllText('table thead th');
  }

  // Chờ bảng load xong
  async waitForTableToLoad(): Promise<void> {
    await this.page.waitForSelector('table tbody tr', { timeout: 5000 });
  }

  // Xuất dữ liệu bảng
  async exportTableData(format: string): Promise<void> {
    await this.click(`button[data-action="export-${format}"]`);
  }

  // Đi tới trang cụ thể
  async setPaginationPage(page: number): Promise<void> {
    await this.click(`button[data-page="${page}"]`);
  }

  // Lấy trang hiện tại
  async getCurrentPage(): Promise<number> {
    const activeButton = await this.page.getAttribute('button[data-page][aria-current="page"]', 'data-page');
    return parseInt(activeButton || '1', 10);
  }
}

test.describe('UI Table & Data Grid Tests', () => {
  // Instance TablePage
  let tablePage: TablePage;

  // Setup: Trước mỗi test, load trang bảng dữ liệu
  test.beforeEach(async ({ page, envConfig }) => {
    tablePage = new TablePage(page);
    // Navigate tới trang có bảng dữ liệu
    await tablePage.goto(`${envConfig.baseURL}/data-table`);
    // Chờ bảng load
    await tablePage.waitForTableToLoad();
  });

  test.describe('Table Display', () => {
    // *** KIỂM TRA HIỂN THỊ BẢNG ***

    test('Table renders with data', async () => {
      // Test: Bảng phải render với dữ liệu
      // Đếm số hàng dữ liệu
      const rowCount = await tablePage.getTableRows();
      // Kiểm tra: Phải có ít nhất 1 hàng dữ liệu
      expect(rowCount).toBeGreaterThan(0);
    });

    test('Table has correct column headers', async () => {
      // Test: Bảng phải có headers đúng
      // Lấy danh sách headers
      const headers = await tablePage.getTableHeaders();
      // Kiểm tra: Phải có headers
      expect(headers.length).toBeGreaterThan(0);
      // Kiểm tra: Headers phải chứa 'ID' và 'Name'
      expect(headers).toContain('ID');
      expect(headers).toContain('Name');
    });

    test('Table displays correct data in cells', async () => {
      // Test: Dữ liệu trong cell phải có nội dung
      // Lấy nội dung cell ở hàng 1, cột 1
      const cellText = await tablePage.getTableCellText(1, 1);
      // Kiểm tra: Cell phải có text
      expect(cellText).toBeTruthy();
      // Kiểm tra: Text phải có độ dài > 0
      expect(cellText.length).toBeGreaterThan(0);
    });

    test('All table rows have consistent columns', async () => {
      // Test: Tất cả hàng phải có cùng số cột
      // Lấy số hàng
      const rowCount = await tablePage.getTableRows();
      // Lấy số headers
      const headerCount = (await tablePage.getTableHeaders()).length;

      // Kiểm tra 5 hàng đầu
      for (let i = 1; i <= Math.min(rowCount, 5); i++) {
        // Lấy dữ liệu hàng
        const data = await tablePage.getTableData();
        // Kiểm tra: Số cột phải bằng số headers
        expect(data[i - 1].length).toBe(headerCount);
      }
    });
  });

  test.describe('Table Sorting', () => {
    test('Sort table by Name column', async () => {
      await tablePage.sortTableByColumn('Name');
      const data = await tablePage.getTableData();

      // Verify first few items are sorted
      for (let i = 0; i < data.length - 1; i++) {
        const current = data[i][1]; // Assuming Name is 2nd column
        const next = data[i + 1][1];
        if (current && next) {
          expect(current.localeCompare(next)).toBeLessThanOrEqual(0);
        }
      }
    });

    test('Sort table in ascending and descending order', async () => {
      await tablePage.sortTableByColumn('ID');
      const ascData = await tablePage.getTableData();

      await tablePage.sortTableByColumn('ID');
      const descData = await tablePage.getTableData();

      // Should be different order after second click
      expect(ascData[0]).not.toEqual(descData[0]);
    });

    test('Sort by numeric column', async () => {
      await tablePage.sortTableByColumn('Age');
      const data = await tablePage.getTableData();

      // Verify numeric sorting
      for (let i = 0; i < data.length - 1; i++) {
        const current = parseInt(data[i][3], 10); // Age column
        const next = parseInt(data[i + 1][3], 10);
        if (!isNaN(current) && !isNaN(next)) {
          expect(current).toBeLessThanOrEqual(next);
        }
      }
    });
  });

  test.describe('Table Filtering', () => {
    test('Filter table by text search', async () => {
      await tablePage.filterTableByValue('input[placeholder="Search..."]', 'John');
      const data = await tablePage.getTableData();

      expect(data.length).toBeGreaterThan(0);
      data.forEach(row => {
        const rowText = row.join(' ').toLowerCase();
        expect(rowText).toContain('john');
      });
    });

    test('Filter results in reduced rows', async () => {
      const initialRows = await tablePage.getTableRows();

      await tablePage.filterTableByValue('input[data-column="status"]', 'active');
      const filteredRows = await tablePage.getTableRows();

      expect(filteredRows).toBeLessThanOrEqual(initialRows);
    });

    test('Clear filter restores all rows', async () => {
      const initialRows = await tablePage.getTableRows();

      await tablePage.filterTableByValue('input[placeholder="Search..."]', 'test');
      await tablePage.fill('input[placeholder="Search..."]', '');
      await tablePage.page.press('input[placeholder="Search..."]', 'Enter');

      const restoredRows = await tablePage.getTableRows();
      expect(restoredRows).toBe(initialRows);
    });

    test('Filter by multiple columns', async () => {
      await tablePage.filterTableByValue('select[data-column="department"]', 'Engineering');
      await tablePage.filterTableByValue('select[data-column="status"]', 'active');

      const data = await tablePage.getTableData();
      expect(data.length).toBeGreaterThan(0);
    });
  });

  test.describe('Table Pagination', () => {
    test('Navigate to different pages', async () => {
      const initialPage = await tablePage.getCurrentPage();
      expect(initialPage).toBe(1);

      await tablePage.setPaginationPage(2);
      const currentPage = await tablePage.getCurrentPage();
      expect(currentPage).toBe(2);
    });

    test('Each page displays correct rows', async () => {
      const rowsPage1 = await tablePage.getTableRows();
      expect(rowsPage1).toBeGreaterThan(0);

      await tablePage.setPaginationPage(2);
      await tablePage.waitForTableToLoad();
      const rowsPage2 = await tablePage.getTableRows();

      expect(rowsPage2).toBeGreaterThan(0);
    });

    test('Next and Previous buttons work', async () => {
      const initialPage = await tablePage.getCurrentPage();

      await tablePage.click('button[data-action="next-page"]');
      let currentPage = await tablePage.getCurrentPage();
      expect(currentPage).toBe(initialPage + 1);

      await tablePage.click('button[data-action="prev-page"]');
      currentPage = await tablePage.getCurrentPage();
      expect(currentPage).toBe(initialPage);
    });

    test('Last page button navigates correctly', async () => {
      await tablePage.click('button[data-action="last-page"]');
      const currentPage = await tablePage.getCurrentPage();
      expect(currentPage).toBeGreaterThan(1);
    });
  });

  test.describe('Table Row Interaction', () => {
    test('Click row opens details', async () => {
      await tablePage.clickTableRow(1);
      await tablePage.waitForElement('[data-test="row-details"]');

      const isVisible = await tablePage.isVisible('[data-test="row-details"]');
      expect(isVisible).toBeTruthy();
    });

    test('Row selection/highlight', async () => {
      await tablePage.clickTableRow(1);

      const hasSelectedClass = await tablePage.page.evaluate(() => {
        return document.querySelector('table tbody tr:nth-child(1)')?.classList.contains('selected');
      });

      expect(hasSelectedClass).toBeTruthy();
    });

    test('Multiple row selection', async () => {
      await tablePage.click('table tbody tr:nth-child(1) input[type="checkbox"]');
      await tablePage.click('table tbody tr:nth-child(2) input[type="checkbox"]');

      const selectedRows = await tablePage.page.evaluate(() => {
        return document.querySelectorAll('table tbody tr input[type="checkbox"]:checked').length;
      });

      expect(selectedRows).toBe(2);
    });
  });

  test.describe('Table Export & Actions', () => {
    test('Export table to CSV', async () => {
      await tablePage.exportTableData('csv');
      // Wait for download or notification
      await tablePage.page.waitForSelector('[data-test="export-success"]', { timeout: 5000 });

      const message = await tablePage.getText('[data-test="export-success"]');
      expect(message).toContain('CSV');
    });

    test('Export table to Excel', async () => {
      await tablePage.exportTableData('xlsx');
      await tablePage.page.waitForSelector('[data-test="export-success"]', { timeout: 5000 });

      const message = await tablePage.getText('[data-test="export-success"]');
      expect(message).toContain('Excel');
    });

    test('Export table to PDF', async () => {
      await tablePage.exportTableData('pdf');
      await tablePage.page.waitForSelector('[data-test="export-success"]', { timeout: 5000 });

      const message = await tablePage.getText('[data-test="export-success"]');
      expect(message).toContain('PDF');
    });
  });
});
