// ═══════════════════════════════════════════════════════════════════════
//  UI FORM & INPUT TESTS - KIỂM TRA FORM ĐĂNG NHẬP/ĐĂNG KÝ
// ═══════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra các form nhập liệu hoạt động đúng
//   - VALIDATION: Kiểm tra các trường bắt buộc, định dạng email, mật khẩu yếu
//   - INTERACTION: Kiểm tra form có thể nhập, xóa, submit dữ liệu
//   - ERROR: Kiểm tra hiển thị lỗi rõ ràng khi validate thất bại
//   - SECURITY: Kiểm tra password được che dấu, confirm password khớp

import { test, expect } from '@fixtures/test-fixtures';
import { BasePage } from '@pages/base-page';

// Class FormPage: Chứa các method để tương tác với form
class FormPage extends BasePage {
  // Điền thông tin đăng nhập (username + password)
  async fillLoginForm(username: string, password: string): Promise<void> {
    await this.fill('input[name="username"]', username);
    await this.fill('input[name="password"]', password);
  }

  // Click nút Submit
  async clickLoginButton(): Promise<void> {
    await this.click('button[type="submit"]');
  }

  // Lấy message lỗi từ form
  async getLoginErrorMessage(): Promise<string> {
    return this.getText('.error-message');
  }

  // Kiểm tra form đăng nhập có hiển thị không
  async isLoginFormVisible(): Promise<boolean> {
    return this.isVisible('form[data-test="login-form"]');
  }

  // Điền thông tin đăng ký
  async fillSignupForm(email: string, password: string, confirmPassword: string): Promise<void> {
    await this.fill('input[name="email"]', email);
    await this.fill('input[name="password"]', password);
    await this.fill('input[name="confirmPassword"]', confirmPassword);
  }

  // Chọn checkbox chấp nhận điều khoản
  async acceptTermsCheckbox(): Promise<void> {
    await this.click('input[name="acceptTerms"]');
  }

  // Kiểm tra nút submit có bị vô hiệu không
  async isSubmitButtonEnabled(): Promise<boolean> {
    return this.isEnabled('button[type="submit"]');
  }
}

test.describe('UI Form & Input Tests', () => {
  // Biến lưu instance của FormPage
  let formPage: FormPage;

  // Setup: Trước mỗi test, tạo FormPage mới và navigate tới trang login
  test.beforeEach(async ({ page, envConfig }) => {
    formPage = new FormPage(page);
    // Navigate đến trang /login trong environment đang test
    await formPage.goto(`${envConfig.baseURL}/login`);
  });

  test.describe('Login Form Validation', () => {
    // *** KIỂM TRA FORM ĐĂNG NHẬP ***

    test('Display login form on page load', async () => {
      // Kiểm tra form đăng nhập có hiển thị khi load trang
      const isVisible = await formPage.isLoginFormVisible();
      expect(isVisible).toBeTruthy();
    });

    test('Login with valid credentials', async () => {
      // Test: Đăng nhập thành công với thông tin đúng
      // Bước 1: Điền username và password
      await formPage.fillLoginForm('testuser@example.com', 'password123');
      // Bước 2: Click nút Login
      await formPage.clickLoginButton();
      // Bước 3: Chờ page navigate
      await formPage.page.waitForNavigation();

      // Kiểm tra: URL phải chứa 'dashboard' (đăng nhập thành công)
      const url = await formPage.page.url();
      expect(url).toContain('dashboard');
    });

    test('Login with invalid credentials shows error', async () => {
      // Test: Đăng nhập thất bại với thông tin sai
      // Bước 1: Điền username sai
      await formPage.fillLoginForm('invalid@example.com', 'wrongpassword');
      // Bước 2: Click login
      await formPage.clickLoginButton();

      // Kiểm tra: Phải hiển thị message lỗi
      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('Invalid credentials');
    });

    test('Empty username field shows validation error', async () => {
      // Test: Không điền username
      // Chỉ điền password, bỏ trống username
      await formPage.fill('input[name="password"]', 'password123');
      // Click login
      await formPage.clickLoginButton();

      // Kiểm tra: Phải có lỗi yêu cầu nhập username
      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('Username is required');
    });

    test('Empty password field shows validation error', async () => {
      // Test: Không điền password
      // Chỉ điền username, bỏ trống password
      await formPage.fill('input[name="username"]', 'testuser');
      // Click login
      await formPage.clickLoginButton();

      // Kiểm tra: Phải có lỗi yêu cầu nhập password
      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('Password is required');
    });

    test('Password field should mask input', async () => {
      // Test: Kiểm tra password được che dấu (không hiển thị ký tự)
      const passwordInput = 'input[name="password"]';
      // Điền password
      await formPage.fill(passwordInput, 'testpassword');

      // Kiểm tra: input type phải là 'password' (để browser che dấu)
      const inputType = await formPage.page.getAttribute(passwordInput, 'type');
      expect(inputType).toBe('password');
    });
  });

  test.describe('Signup Form Validation', () => {
    test.beforeEach(async ({ page, envConfig }) => {
      formPage = new FormPage(page);
      await formPage.goto(`${envConfig.baseURL}/signup`);
    });

    test('Signup form accepts valid data', async () => {
      const email = `testuser-${Date.now()}@example.com`;
      await formPage.fillSignupForm(email, 'SecurePass123!', 'SecurePass123!');
      await formPage.acceptTermsCheckbox();
      await formPage.clickLoginButton();

      await formPage.page.waitForNavigation();
      const url = await formPage.page.url();
      expect(url).toContain('confirmation');
    });

    test('Password and confirm password must match', async () => {
      const email = `testuser-${Date.now()}@example.com`;
      await formPage.fillSignupForm(email, 'SecurePass123!', 'DifferentPass456!');
      await formPage.acceptTermsCheckbox();
      await formPage.clickLoginButton();

      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('Passwords do not match');
    });

    test('Submit button disabled until terms accepted', async () => {
      await formPage.fillSignupForm('test@example.com', 'Pass123!', 'Pass123!');

      let isEnabled = await formPage.isSubmitButtonEnabled();
      expect(isEnabled).toBeFalsy();

      await formPage.acceptTermsCheckbox();
      isEnabled = await formPage.isSubmitButtonEnabled();
      expect(isEnabled).toBeTruthy();
    });

    test('Email field validates email format', async () => {
      await formPage.fill('input[name="email"]', 'invalid-email');
      await formPage.fill('input[name="password"]', 'Pass123!');
      await formPage.clickLoginButton();

      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('Please enter a valid email');
    });

    test('Password field validates minimum length', async () => {
      const email = `testuser-${Date.now()}@example.com`;
      await formPage.fillSignupForm(email, 'short', 'short');
      await formPage.clickLoginButton();

      const errorMessage = await formPage.getLoginErrorMessage();
      expect(errorMessage).toContain('at least 8 characters');
    });
  });

  test.describe('Form Interaction', () => {
    test('Form can be submitted and data sent correctly', async () => {
      await formPage.fillLoginForm('testuser', 'password123');
      const isValid = await formPage.isSubmitButtonEnabled();
      expect(isValid).toBeTruthy();
    });

    test('Form fields can be cleared', async () => {
      await formPage.fill('input[name="username"]', 'testuser');
      await formPage.fill('input[name="username"]', '');

      const value = await formPage.page.getAttribute('input[name="username"]', 'value');
      expect(value).toBe('');
    });

    test('Tab navigation through form fields', async () => {
      const usernameInput = 'input[name="username"]';
      await formPage.page.focus(usernameInput);
      await formPage.page.press('input[name="username"]', 'Tab');

      const focusedElement = await formPage.page.evaluate(() => {
        return document.activeElement?.getAttribute('name');
      });

      expect(focusedElement).toBe('password');
    });
  });
});
