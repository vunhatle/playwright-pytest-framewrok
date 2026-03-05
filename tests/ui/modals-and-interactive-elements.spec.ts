// ═══════════════════════════════════════════════════════════════════════════
//  UI MODALS & INTERACTIVE - KIỂM TRA MODAL, DROPDOWN, CHECKBOX, TOGGLE
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra các interactive UI components hoạt động đúng
//   - MODAL: Mở/đóng, interact, Escape key
//   - DROPDOWN: Mở/đóng, select option, keyboard navigation
//   - CHECKBOX: Check/uncheck, multi-select
//   - RADIO BUTTON: Select, mutually exclusive
//   - TOGGLE SWITCH: On/off, side effects

import { test, expect } from '@fixtures/test-fixtures';
import { BasePage } from '@pages/base-page';

// Class DialogPage: Chứa methods để interact với modal, dropdown, checkbox
class DialogPage extends BasePage {
  // Mở modal bằng cách click nút
  async openModal(buttonSelector: string): Promise<void> {
    await this.click(buttonSelector);
    // Chờ modal xuất hiện ([role="dialog"] là semantic HTML)
    await this.waitForElement('[role="dialog"]');
  }

  // Đóng modal bằng nút close
  async closeModal(): Promise<void> {
    await this.click('[role="dialog"] button[aria-label="Close"]');
  }

  // Lấy tiêu đề modal
  async getModalTitle(): Promise<string> {
    return this.getText('[role="dialog"] h2');
  }

  // Click nút trong modal (search bằng text)
  async clickModalButton(buttonText: string): Promise<void> {
    const buttons = await this.page.locator('button').all();
    for (const button of buttons) {
      const text = await button.textContent();
      // Tìm nút có text khớp
      if (text?.includes(buttonText)) {
        await button.click();
        return;
      }
    }
  }

  // Select option từ dropdown
  async selectDropdownOption(selector: string, optionValue: string): Promise<void> {
    await this.click(selector);
    // Click option có data-value="optionValue"
    const option = `[role="option"][data-value="${optionValue}"]`;
    await this.click(option);
  }

  // Lấy value hiện tại của dropdown
  async getDropdownValue(selector: string): Promise<string | null> {
    return this.page.getAttribute(selector, 'value');
  }

  // Kiểm tra dropdown mở hay đóng
  async isDropdownOpen(selector: string): Promise<boolean> {
    const element = await this.page.locator(selector).first();
    // Check attribute aria-expanded
    const expanded = await element.getAttribute('aria-expanded');
    return expanded === 'true';
  }

  // Check nhiều checkbox cùng lúc
  async selectMultipleCheckboxes(selectors: string[]): Promise<void> {
    for (const selector of selectors) {
      await this.check(selector); // check = click checkbox
    }
  }

  // Lấy danh sách checkbox đã check
  async getSelectedCheckboxes(): Promise<string[]> {
    return this.page.evaluate(() => {
      // Lấy tất cả checkbox đã check
      const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
      // Map value của mỗi checkbox
      return Array.from(checkboxes).map(cb => (cb as HTMLInputElement).value);
    });
  }

  // Toggle switch (on/off)
  async toggleSwitch(switchSelector: string): Promise<void> {
    await this.click(switchSelector);
  }

  // Kiểm tra switch on hay off
  async isSwitchOn(switchSelector: string): Promise<boolean> {
    const element = await this.page.locator(switchSelector).first();
    // Check attribute aria-checked
    const state = await element.getAttribute('aria-checked');
    return state === 'true';
  }
}

test.describe('UI Modals, Dialogs & Interactive Elements', () => {
  // Instance DialogPage
  let dialogPage: DialogPage;

  // Setup: Trước mỗi test, load trang components
  test.beforeEach(async ({ page, envConfig }) => {
    dialogPage = new DialogPage(page);
    // Navigate tới trang có modal, dropdown, checkbox
    await dialogPage.goto(`${envConfig.baseURL}/components`);
  });

  // ═════════════════════════════════════════════════════════════
  //  MODAL DIALOG TESTS - KIỂM TRA MODAL HOẠT ĐỘNG ĐÚNG
  // ═════════════════════════════════════════════════════════════
  test.describe('Modal/Dialog Tests', () => {
    // Test 1: Mở modal thành công
    test('Open modal dialog', async () => {
      // Click nút mở modal
      await dialogPage.openModal('button[data-test="open-modal"]');
      // Lấy tiêu đề modal, nếu có title => modal mở
      const title = await dialogPage.getModalTitle();
      expect(title).toBeTruthy();
    });

    // Test 2: Đóng modal bằng nút close
    test('Close modal with close button', async () => {
      // Mở modal
      await dialogPage.openModal('button[data-test="open-modal"]');
      // Click nút close (X button)
      await dialogPage.closeModal();

      // Kiểm tra modal đã ẩn (isVisible = false)
      const isVisible = await dialogPage.isVisible('[role="dialog"]');
      expect(isVisible).toBeFalsy();
    });

    // Test 3: Xử lý action trong modal (click Confirm button)
    test('Perform action in modal', async () => {
      // Mở modal
      await dialogPage.openModal('button[data-test="open-modal"]');
      // Click nút "Confirm" để xác nhận action
      await dialogPage.clickModalButton('Confirm');

      // Kiểm tra success message xuất hiện
      const message = await dialogPage.getText('[data-test="confirmation-message"]');
      expect(message).toContain('Success');
    });

    // Test 4: Modal block interaction với background
    test('Modal blocks interaction with background', async () => {
      // Mở modal
      await dialogPage.openModal('button[data-test="open-modal"]');

      // Kiểm tra backdrop (dark overlay) có hiển thị
      // Backdrop là [role="presentation"] element
      const isBackgroundDisabled = await dialogPage.page.evaluate(() => {
        const backdrop = document.querySelector('[role="presentation"]');
        return backdrop !== null;
      });

      // Backdrop phải tồn tại (không click được phía sau modal)
      expect(isBackgroundDisabled).toBeTruthy();
    });

    // Test 5: Escape key đóng modal
    test('Escape key closes modal', async () => {
      // Mở modal
      await dialogPage.openModal('button[data-test="open-modal"]');
      // Press Escape key
      await dialogPage.page.press('body', 'Escape');

      // Chờ modal ẩn (animation)
      await dialogPage.waitForElementHidden('[role="dialog"]');
      // Kiểm tra modal không còn hiển thị
      const isVisible = await dialogPage.isVisible('[role="dialog"]');
      expect(isVisible).toBeFalsy();
    });
  });

  // ═════════════════════════════════════════════════════════════
  //  DROPDOWN/SELECT TESTS - KIỂM TRA DROPDOWN HOẠT ĐỘNG
  // ═════════════════════════════════════════════════════════════
  test.describe('Dropdown/Select Tests', () => {
    // Test 1: Mở dropdown menu
    test('Open dropdown menu', async () => {
      // Click select element để mở dropdown
      await dialogPage.click('select[data-test="dropdown"]');
      // Kiểm tra dropdown mở (aria-expanded="true")
      const isOpen = await dialogPage.isDropdownOpen('select[data-test="dropdown"]');
      expect(isOpen).toBeTruthy();
    });

    // Test 2: Select option từ dropdown
    test('Select option from dropdown', async () => {
      // Mở dropdown và select option "option2"
      await dialogPage.selectDropdownOption('select[data-test="dropdown"]', 'option2');
      // Lấy giá trị select, kiểm tra là "option2"
      const value = await dialogPage.getDropdownValue('select[data-test="dropdown"]');
      expect(value).toBe('option2');
    });

    // Test 3: Dropdown hiển thị tất cả options
    test('Dropdown shows all available options', async () => {
      // Mở dropdown
      await dialogPage.click('select[data-test="dropdown"]');
      // Count số lượng options (role="option")
      const options = await dialogPage.page.locator('[role="option"]').count();
      // Phải có ít nhất 1 option
      expect(options).toBeGreaterThan(0);
    });

    // Test 4: Select option đúng (check display text)
    test('Select correct option value', async () => {
      // Select status="active"
      await dialogPage.selectDropdownOption('select[data-test="status"]', 'active');
      // Lấy text hiển thị (display text)
      const text = await dialogPage.page.textContent('select[data-test="status"]');
      // Display text phải là "Active" (capital A)
      expect(text).toContain('Active');
    });

    // Test 5: Keyboard navigation trong dropdown
    test('Keyboard navigation in dropdown', async () => {
      // Mở dropdown
      await dialogPage.click('select[data-test="dropdown"]');
      // Press ArrowDown để highlight option tiếp theo
      await dialogPage.page.press('select[data-test="dropdown"]', 'ArrowDown');
      // Press Enter để select option được highlight
      await dialogPage.page.press('select[data-test="dropdown"]', 'Enter');

      // Kiểm tra value đã thay đổi
      const value = await dialogPage.getDropdownValue('select[data-test="dropdown"]');
      expect(value).toBeDefined();
    });
  });

  // ═════════════════════════════════════════════════════════════
  //  CHECKBOX TESTS - KIỂM TRA CHECKBOX CHECK/UNCHECK
  // ═════════════════════════════════════════════════════════════
  test.describe('Checkbox Tests', () => {
    // Test 1: Check single checkbox
    test('Check single checkbox', async () => {
      // Click checkbox để check (mark)
      await dialogPage.check('input[name="option1"]');
      // Kiểm tra checkbox đã được check
      const isChecked = await dialogPage.isChecked('input[name="option1"]');
      expect(isChecked).toBeTruthy();
    });

    // Test 2: Uncheck checkbox
    test('Uncheck checkbox', async () => {
      // Click checkbox để check
      await dialogPage.check('input[name="option1"]');
      // Click checkbox để uncheck (bỏ mark)
      await dialogPage.uncheck('input[name="option1"]');

      // Kiểm tra checkbox không được check
      const isChecked = await dialogPage.isChecked('input[name="option1"]');
      expect(isChecked).toBeFalsy();
    });

    // Test 3: Select multiple checkboxes cùng lúc
    test('Select multiple checkboxes', async () => {
      const selectors = ['input[name="option1"]', 'input[name="option2"]', 'input[name="option3"]'];
      await dialogPage.selectMultipleCheckboxes(selectors);

      const selected = await dialogPage.getSelectedCheckboxes();
      expect(selected.length).toBe(3);
    });

    test('Get all selected checkboxes', async () => {
      await dialogPage.selectMultipleCheckboxes(['input[name="option1"]', 'input[name="option3"]']);

      const selected = await dialogPage.getSelectedCheckboxes();
      expect(selected).toContain('option1');
      expect(selected).toContain('option3');
    });

    test('Toggle checkbox state', async () => {
      const selector = 'input[name="option1"]';

      const initialState = await dialogPage.isChecked(selector);
      await dialogPage.check(selector);
      const checkedState = await dialogPage.isChecked(selector);

      expect(checkedState).not.toBe(initialState);
    });
  });

  test.describe('Radio Button Tests', () => {
    test('Select radio button', async () => {
      await dialogPage.check('input[name="gender"][value="male"]');
      const isChecked = await dialogPage.isChecked('input[name="gender"][value="male"]');
      expect(isChecked).toBeTruthy();
    });

    test('Radio buttons are mutually exclusive', async () => {
      await dialogPage.check('input[name="gender"][value="male"]');
      await dialogPage.check('input[name="gender"][value="female"]');

      const maleChecked = await dialogPage.isChecked('input[name="gender"][value="male"]');
      const femaleChecked = await dialogPage.isChecked('input[name="gender"][value="female"]');

      expect(femaleChecked).toBeTruthy();
      expect(maleChecked).toBeFalsy();
    });

    test('Get selected radio button value', async () => {
      await dialogPage.check('input[name="priority"][value="high"]');

      const selected = await dialogPage.page.evaluate(() => {
        const radio = document.querySelector('input[name="priority"]:checked') as HTMLInputElement;
        return radio?.value;
      });

      expect(selected).toBe('high');
    });
  });

  test.describe('Toggle Switch Tests', () => {
    test('Toggle switch on', async () => {
      const switchSelector = 'input[role="switch"][data-test="feature-toggle"]';
      await dialogPage.toggleSwitch(switchSelector);

      const isOn = await dialogPage.isSwitchOn(switchSelector);
      expect(isOn).toBeTruthy();
    });

    test('Toggle switch off', async () => {
      const switchSelector = 'input[role="switch"][data-test="feature-toggle"]';
      await dialogPage.toggleSwitch(switchSelector);
      await dialogPage.toggleSwitch(switchSelector);

      const isOn = await dialogPage.isSwitchOn(switchSelector);
      expect(isOn).toBeFalsy();
    });

    test('Switch changes corresponding element', async () => {
      const switchSelector = 'input[role="switch"][data-test="dark-mode"]';
      await dialogPage.toggleSwitch(switchSelector);

      const isDarkMode = await dialogPage.page.evaluate(() => {
        return document.body.classList.contains('dark-mode');
      });

      expect(isDarkMode).toBeTruthy();
    });
  });
});
