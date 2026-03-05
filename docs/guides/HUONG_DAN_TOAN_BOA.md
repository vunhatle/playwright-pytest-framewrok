# 📚 Hướng Dẫn Toàn Bộ Framework Automation

**Ngôn ngữ**: Tiếng Việt  
**Phiên bản**: 1.0.0  
**Cập nhật**: 20/01/2026

---

## 📖 Mục lục

1. [Giới thiệu](#1-giới-thiệu)
2. [Cài đặt & Khởi động](#2-cài-đặt--khởi-động)
3. [Cấu trúc Dự án](#3-cấu-trúc-dự-án)
4. [Python Utilities (Công cụ chung)](#4-python-utilities-công-cụ-chung)
5. [Viết Test Python](#5-viết-test-python)
6. [Viết Test TypeScript](#6-viết-test-typescript)
7. [Test Suite & Tổ chức](#7-test-suite--tổ-chức)
8. [Chạy Test Locally](#8-chạy-test-locally)
9. [CI/CD Integration](#9-cicd-integration)
10. [Debugging & Troubleshooting](#10-debugging--troubleshooting)
11. [Best Practices](#11-best-practices)
12. [FAQ](#12-faq)

---

## 1. Giới Thiệu

### Framework này là gì?

Một framework automation **hybrid** kết hợp:
- **Python**: Viết các hàm chung, utilities, test logic
- **TypeScript**: Viết UI test với Playwright
- **Hybrid**: Dùng Python để sinh test data, utilities; TypeScript để automation UI

### Tại sao hybrid?

```
✅ Python: 
   - Dễ viết, dễ bảo trì
   - Cộng đồng lớn, thư viện nhiều
   - Tốt cho data generation, API testing

✅ TypeScript:
   - Playwright native support
   - Type safety, IDE support tốt
   - Chạy nhanh
```

### Cấu trúc high-level

```
Python Utils (Công cụ chung)
       ↓
Python Tests + TS Tests (Viết test)
       ↓
Test Suites (Tổ chức test)
       ↓
CI/CD Pipelines (GitHub Actions / Jenkins)
       ↓
Reports & Notifications (Kết quả & thông báo)
```

---

## 2. Cài đặt & Khởi động

### Bước 1: Clone / Tải project

```bash
git clone <repo-url>
cd playwright-automation
```

### Bước 2: Cài đặt Node.js packages

```bash
npm install
```

**Cài đặt gì?**
- Playwright (v1.40+)
- TypeScript
- Testing frameworks
- Utilities khác

### Bước 3: Cài đặt Python utilities

```bash
npm run setup:python
```

**Lệnh này sẽ:**
- Tạo virtual environment (nếu chưa có)
- Cài đặt Python dependencies
- Cài đặt Playwright Python

### Bước 4: Cài đặt Playwright browsers

```bash
npx playwright install
```

**Cài những gì?**
- Chromium
- Firefox (optional)
- WebKit (optional)

### ✅ Kiểm tra Cài đặt

```bash
# Kiểm tra Node.js
node -v  # Phải ≥ 18.0.0

# Kiểm tra npm
npm -v   # Phải ≥ 10.0.0

# Kiểm tra Python
python -v  # Phải ≥ 3.10

# Kiểm tra Playwright
npx playwright -v  # Phải ≥ 1.40.0
```

---

## 3. Cấu trúc Dự án

```
playwright-automation/
├── python_utils/                    # 🐍 Công cụ Python chung
│   ├── __init__.py
│   ├── logger.py                   # Logger system
│   ├── helpers.py                  # Helper functions
│   ├── page_base.py                # Base page class
│   ├── assertions.py               # Custom assertions
│   └── data_generators.py          # Data generation
│
├── examples_python/                 # 🐍 Ví dụ test Python
│   ├── example_login.py
│   ├── example_search.py
│   ├── example_form_filling.py
│   ├── example_data_driven.py
│   └── example_logger_helpers.py
│
├── tests/                           # 📝 Test files
│   ├── ui/                         # UI tests (TypeScript)
│   ├── api/                        # API tests
│   ├── database/                   # Database tests
│   ├── integration/                # Integration tests
│   └── algorithms/                 # Algorithm tests
│
├── fixtures/                        # 🔧 Playwright fixtures
│   └── test-fixtures.ts
│
├── config/                          # ⚙️ Configuration files
│   ├── database.ts
│   ├── environments.ts
│   ├── i18n.ts
│   └── prometheus.yml
│
├── utils/                           # 🛠️ TypeScript utilities
│   ├── api-client.ts
│   ├── logger.ts
│   ├── data-generators.ts
│   └── ... (và nhiều utilities khác)
│
├── test-suites-config.py           # Test suite configurations
├── run-test-suite.py               # Test runner script
├── playwright.config.ts            # Playwright config
├── pytest.ini                       # Python pytest config
├── tsconfig.json                   # TypeScript config
│
├── .github/workflows/
│   └── playwright-ci.yml           # GitHub Actions workflow
│
├── Jenkinsfile-multi-stage         # Jenkins pipeline
│
└── docs/                           # 📚 Documentation
    ├── SETUP_GUIDE.md
    ├── HYBRID_FRAMEWORK_GUIDE.md
    ├── CI_CD_TEST_SUITES_GUIDE.md
    ├── FAQ_TROUBLESHOOTING.md
    └── ...
```

### Chú thích

| Folder | Mục đích | Ngôn ngữ |
|--------|---------|----------|
| `python_utils/` | Công cụ chung, dùng bởi mọi test | Python |
| `examples_python/` | Ví dụ cách viết test | Python |
| `tests/ui/` | Automation test UI | TypeScript |
| `tests/api/` | API testing | TypeScript |
| `fixtures/` | Playwright fixtures (setup/teardown) | TypeScript |
| `config/` | Configuration (database, environments, ...) | Cả hai |
| `utils/` | TypeScript utilities | TypeScript |

---

## 4. Python Utilities (Công cụ chung)

### 4.1 Logger - Hệ thống ghi log

**File**: `python_utils/logger.py`

**Sử dụng**:
```python
from python_utils.logger import logger

# Ghi log
logger.info("Đăng nhập thành công")
logger.error("Có lỗi xảy ra!")
logger.debug("Debug info")
logger.warning("Cảnh báo")
```

**Output**:
```
[2026-01-20 10:30:45] INFO: Đăng nhập thành công
[2026-01-20 10:30:46] ERROR: Có lỗi xảy ra!
[2026-01-20 10:30:47] DEBUG: Debug info
[2026-01-20 10:30:48] WARNING: Cảnh báo
```

### 4.2 Helpers - Hàm hỗ trợ

**File**: `python_utils/helpers.py`

**Các hàm chính**:

```python
from python_utils.helpers import (
    delay,              # Chờ một khoảng thời gian
    retry,              # Thử lại hàm nhiều lần
    generate_user,      # Sinh dữ liệu user
    generate_product,   # Sinh dữ liệu product
    wait_for_element,   # Chờ element xuất hiện
    validate_url,       # Kiểm tra URL
    get_timestamp       # Lấy timestamp hiện tại
)

# Ví dụ
await delay(2)  # Chờ 2 giây

# Retry 3 lần
result = await retry(
    lambda: browser.goto("https://example.com"),
    retries=3
)

# Sinh user data
user = generate_user()
# {'name': 'John Doe', 'email': 'john@example.com', 'password': 'Pass123!'}

# Sinh product data
product = generate_product()
# {'name': 'Laptop', 'price': 999.99, 'stock': 10}
```

### 4.3 BasePage - Trang base

**File**: `python_utils/page_base.py`

**Sử dụng**:
```python
from python_utils.page_base import BasePage

class LoginPage(BasePage):
    # Định nghĩa selectors
    USERNAME_INPUT = "input[name='username']"
    PASSWORD_INPUT = "input[name='password']"
    LOGIN_BUTTON = "button:has-text('Login')"
    ERROR_MESSAGE = ".error"
    
    async def login(self, username, password):
        """Đăng nhập"""
        await self.fill(self.USERNAME_INPUT, username)
        await self.fill(self.PASSWORD_INPUT, password)
        await self.click(self.LOGIN_BUTTON)
        await self.wait_for_navigation()
    
    async def get_error_message(self):
        """Lấy thông báo lỗi"""
        return await self.get_text(self.ERROR_MESSAGE)

# Sử dụng
login_page = LoginPage(page)
await login_page.login("user@example.com", "password123")
```

**Các method có sẵn**:
- `fill(selector, text)` - Điền text
- `click(selector)` - Click element
- `get_text(selector)` - Lấy text
- `is_visible(selector)` - Kiểm tra visible
- `wait_for_element(selector)` - Chờ element
- `screenshot(path)` - Chụp ảnh
- Và nhiều method khác...

### 4.4 Assertions - Kiểm tra

**File**: `python_utils/assertions.py`

```python
from python_utils.assertions import assert_equal, assert_contains

# Kiểm tra bằng
assert_equal("hello", "hello")

# Kiểm tra có chứa
assert_contains("Hello World", "World")

# Kiểm tra URL
assert_url_equals(page, "https://example.com")

# Kiểm tra element visible
await assert_element_visible(page, "button.login")
```

### 4.5 Data Generators - Sinh dữ liệu

**File**: `python_utils/data_generators.py`

```python
from python_utils.data_generators import (
    generate_user,
    generate_product,
    generate_order,
    generate_payment,
    generate_contact,
    generate_password,
    generate_email
)

# Sinh user
user = generate_user()
# {'name': 'John Doe', 'email': 'john@example.com', ...}

# Sinh product với giá cụ thể
product = generate_product(name="Laptop", price=1000)

# Sinh contact
contact = generate_contact()

# Sinh password mạnh
password = generate_password(length=12, uppercase=True, special_chars=True)
# "A#b$C%d&E@f!"

# Sinh email
email = generate_email()
# "user+2026_01_20_randomstring@example.com"
```

---

## 5. Viết Test Python

### 5.1 Test đơn giản

**File**: `examples_python/example_login.py`

```python
import pytest
from playwright.async_api import async_playwright
from python_utils.logger import logger
from python_utils.page_base import BasePage
from python_utils.helpers import generate_user

class LoginPage(BasePage):
    USERNAME = "input[name='username']"
    PASSWORD = "input[name='password']"
    LOGIN_BUTTON = "button:has-text('Login')"
    
    async def login(self, username, password):
        await self.fill(self.USERNAME, username)
        await self.fill(self.PASSWORD, password)
        await self.click(self.LOGIN_BUTTON)

@pytest.mark.asyncio
async def test_login_success():
    """Test đăng nhập thành công"""
    logger.info("Bắt đầu test đăng nhập")
    
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        try:
            # Truy cập trang
            await page.goto("https://example.com/login")
            
            # Tạo login page
            login_page = LoginPage(page)
            
            # Đăng nhập
            user = generate_user()
            await login_page.login(user['email'], user['password'])
            
            # Kiểm tra đã vào được
            assert "dashboard" in page.url
            logger.info("✓ Đăng nhập thành công")
            
        finally:
            await browser.close()
```

### 5.2 Test data-driven

```python
@pytest.mark.asyncio
@pytest.mark.parametrize("username,password,should_succeed", [
    ("user@test.com", "correct_pass", True),
    ("user@test.com", "wrong_pass", False),
    ("", "password", False),
    ("user@test.com", "", False),
])
async def test_login_data_driven(username, password, should_succeed):
    """Test đăng nhập với nhiều dữ liệu"""
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        await page.goto("https://example.com/login")
        login_page = LoginPage(page)
        
        try:
            await login_page.login(username, password)
            
            if should_succeed:
                assert "dashboard" in page.url
            else:
                assert page.url.endswith("/login")
                
        finally:
            await browser.close()
```

### 5.3 Chạy test Python

```bash
# Chạy tất cả test Python
pytest examples_python/

# Chạy test cụ thể
pytest examples_python/example_login.py

# Chạy test với verbose output
pytest examples_python/ -v

# Chạy test với output chi tiết
pytest examples_python/ -vv -s

# Chạy test nhanh (smoke)
pytest examples_python/ -m smoke

# Chạy test với timeout 30 giây
pytest examples_python/ --timeout=30
```

---

## 6. Viết Test TypeScript

### 6.1 Test đơn giản

**File**: `tests/ui/example.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { testDataFixture, loginFixture } from '../../fixtures/test-fixtures';

test.describe('Login Tests', () => {
  test('should login successfully', async ({ page }) => {
    // Truy cập trang
    await page.goto('https://example.com/login');
    
    // Điền thông tin
    await page.fill('input[name="username"]', 'user@test.com');
    await page.fill('input[name="password"]', 'password123');
    
    // Click Login
    await page.click('button:has-text("Login")');
    
    // Kiểm tra
    await expect(page).toHaveURL(/.*dashboard/);
  });
});
```

### 6.2 Test với Fixtures

```typescript
import { test, expect } from '@playwright/test';

test('should perform action with logged in user', async ({ page, loginFixture }) => {
  // loginFixture đã tự động đăng nhập
  
  // Truy cập dashboard
  await page.goto('https://example.com/dashboard');
  
  // Kiểm tra
  await expect(page.locator('.welcome')).toContainText('Welcome');
});
```

### 6.3 Test API

```typescript
import { test, expect } from '@playwright/test';

test('should get user data from API', async ({ request }) => {
  const response = await request.get('https://api.example.com/user/1');
  
  expect(response.status()).toBe(200);
  
  const json = await response.json();
  expect(json.name).toBe('John Doe');
  expect(json.email).toBe('john@example.com');
});
```

### 6.4 Chạy test TypeScript

```bash
# Chạy tất cả test
npm test

# Chạy test cụ thể
npm test example.spec.ts

# Chạy UI test trên Chrome
npm test -- --project=chromium

# Chạy UI test trên nhiều browser
npm test -- tests/ui/

# Chạy test với UI (headed mode)
npm test -- --headed

# Chạy test và mở debug mode
npm run test:debug

# Chạy test với reporter
npm test -- --reporter=html
```

---

## 7. Test Suite & Tổ chức

### 7.1 Test Suite là gì?

Test Suite = nhóm các test được tổ chức theo mục đích

**Ví dụ**:
- `smoke-tests`: Test nhanh (5 phút) để kiểm tra basic functionality
- `full-tests`: Test đầy đủ (30 phút) với tất cả tính năng
- `integration-tests`: Test integration (60 phút)

### 7.2 Định nghĩa Test Suite

**File**: `test-suites-config.py`

```python
# Định nghĩa suite
PYTHON_QUICK_SUITE = {
    'name': 'Python Quick Tests',
    'tests': ['examples_python/example_login.py', 'examples_python/example_search.py'],
    'timeout': 300,  # 5 phút
    'retries': 1
}

TS_UI_FULL_SUITE = {
    'name': 'TypeScript UI Full',
    'tests': ['tests/ui/**/*.spec.ts'],
    'timeout': 1800,  # 30 phút
    'retries': 2
}
```

### 7.3 Chạy Test Suite

```python
# File: run-test-suite.py

# Cách 1: Chạy suite đã định sẵn
from run_test_suite import python_quick_suite, typescript_full_suite

# Chạy Python quick
result = await python_quick_suite()

# Chạy TS full
result = await typescript_full_suite()
```

**Dòng lệnh**:
```bash
# Chạy Python quick suite
python run-test-suite.py python-quick

# Chạy full suite
python run-test-suite.py python-full

# Chạy TS quick
npm test -- --grep @smoke

# Chạy tất cả
npm test
```

---

## 8. Chạy Test Locally

### 8.1 Chạy test đơn giản

```bash
# Chạy Python tests
pytest

# Chạy TypeScript tests
npm test

# Chạy cả hai
npm run test:all
```

### 8.2 Chạy test với các option khác nhau

```bash
# Chạy nhanh (smoke)
npm run test:quick

# Chạy API tests
npm run test:api

# Chạy UI tests
npm run test:ui

# Chạy Database tests
npm run test:db

# Chạy Integration tests
npm run test:integration
```

### 8.3 Debug test

```bash
# Chạy test với debug UI
npm run test:debug

# Chạy test với verbose output
npm test -- -vv

# Chạy test và giữ browser mở
npm test -- --headed

# Chạy test 1 lần (không retry)
npm test -- --retries=0

# Chạy test cụ thể
npm test example.spec.ts

# Chạy test match pattern
npm test -- --grep "login"
```

### 8.4 Xem kết quả test

```bash
# Xem HTML report
npm run test:report

# Xem trace file
npx playwright show-trace trace.zip

# Xem video của test
ls test-results/
```

---

## 9. CI/CD Integration

### 9.1 GitHub Actions

**File**: `.github/workflows/playwright-ci.yml`

**Cách hoạt động**:
1. Push code lên GitHub
2. Tự động chạy tests
3. Gửi kết quả đến Slack

**Cài đặt**:

```yaml
# .github/workflows/playwright-ci.yml
name: Playwright Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm test
```

**Sử dụng**:
```bash
# Đơn giản chỉ push lên GitHub
git push origin main

# Tự động chạy tests!
```

### 9.2 Jenkins

**File**: `Jenkinsfile-multi-stage`

**Cấu trúc Pipeline**:
```
1. Setup (Cài đặt)
   ↓
2. Smoke Tests (Test nhanh)
   ↓
3. Full Tests (Test đầy đủ)
   ↓
4. Report (Báo cáo)
```

**Cài đặt Jenkins**:
1. Tạo job mới "Playwright Tests"
2. Chọn "Pipeline" job type
3. Trỏ tới `Jenkinsfile-multi-stage`

**Chạy**:
```
Push code → Jenkins detect → Chạy pipeline
```

---

## 10. Debugging & Troubleshooting

### 10.1 Kiểm tra cài đặt

```bash
# Kiểm tra tất cả
npm run check-setup

# Kiểm tra từng cái
node -v
npm -v
python -v
npx playwright --version
```

### 10.2 Lỗi thường gặp

**Lỗi**: "playwright is not installed"
```bash
# Giải pháp
npm install
npx playwright install
```

**Lỗi**: "Python not found"
```bash
# Giải pháp
python -V  # Kiểm tra có Python không
python -m pip install -r requirements.txt
```

**Lỗi**: "Timeout waiting for element"
```javascript
// Giải pháp: Tăng timeout
await page.click('button', { timeout: 10000 }); // 10 giây
```

### 10.3 Debug mode

```bash
# Chạy test với UI debug
npm run test:debug

# Chạy test với trace
npm test -- --trace on

# Xem trace file
npx playwright show-trace trace.zip
```

### 10.4 Log files

```bash
# Xem logs
cat test-results/logs/test.log

# Xem logs chi tiết
grep "ERROR" test-results/logs/test.log

# Xem video test failed
ls test-results/**/*.webm
```

---

## 11. Best Practices

### ✅ Nên làm

1. **Tổ chức test rõ ràng**
   ```python
   # ✅ Tốt
   test_login_success()
   test_login_invalid_password()
   test_login_empty_username()
   
   # ❌ Không tốt
   test_login()
   test_login2()
   test_login3()
   ```

2. **Viết descriptive messages**
   ```python
   # ✅ Tốt
   logger.info("User logged in successfully with email: user@test.com")
   
   # ❌ Không tốt
   logger.info("Login success")
   ```

3. **Sử dụng fixtures**
   ```python
   # ✅ Tốt - Có setup/teardown
   @pytest.fixture
   async def login_user(page):
       await login(page, "user@test.com", "password")
       yield page
       await logout(page)
   
   # ❌ Không tốt - Setup trong mỗi test
   async def test_dashboard(page):
       await login(page, ...)
       # test code
       await logout(page)
   ```

4. **Đặt tên test rõ ràng**
   ```python
   # ✅ Tốt
   async def test_user_can_login_with_valid_credentials():
       ...
   
   # ❌ Không tốt
   async def test_login():
       ...
   ```

5. **Retry cho test flaky**
   ```python
   # ✅ Tốt - Retry nếu flaky
   pytest: retries=2
   
   # ❌ Không tốt - Để failed
   ```

### ❌ Không nên làm

1. **Hard-code dữ liệu**
   ```python
   # ❌ Không tốt
   email = "user@example.com"
   password = "12345678"
   
   # ✅ Tốt
   from python_utils.helpers import generate_user
   user = generate_user()
   ```

2. **Sleep quá nhiều**
   ```python
   # ❌ Không tốt
   import time
   time.sleep(10)  # Chờ 10 giây
   
   # ✅ Tốt - Chờ element
   await page.wait_for_selector('button')
   ```

3. **Test quá dài**
   ```python
   # ❌ Không tốt - Test làm quá nhiều
   async def test_everything():
       # Login
       # Add product
       # Checkout
       # Logout
   
   # ✅ Tốt - Mỗi test 1 việc
   async def test_login(): ...
   async def test_add_product(): ...
   async def test_checkout(): ...
   ```

4. **Bỏ qua lỗi**
   ```python
   # ❌ Không tốt
   try:
       await element.click()
   except:
       pass  # Bỏ qua lỗi
   
   # ✅ Tốt - Handle lỗi đúng cách
   try:
       await element.click()
   except TimeoutError:
       logger.error("Element not found")
       raise
   ```

---

## 12. FAQ

### Q1: Làm sao để viết test Python?

**A**: 
1. Tạo file `tests/my_test.py`
2. Import `pytest` và `playwright`
3. Viết hàm `async def test_...():`
4. Chạy `pytest`

```python
import pytest
from playwright.async_api import async_playwright

@pytest.mark.asyncio
async def test_example():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        # test code
        await browser.close()
```

### Q2: TypeScript hay Python, cái nào tốt hơn?

**A**:
- **Python**: Dễ học, viết nhanh, tốt cho data/API
- **TypeScript**: Type safety, tốt cho UI, chạy nhanh

**Khuyến nghị**:
- Dùng Python cho: Test logic, data generation, API
- Dùng TypeScript cho: UI automation, browser interaction

### Q3: Làm sao để chạy test nhanh hơn?

**A**:
1. Dùng `test:quick` command
2. Chạy test trên nhiều browser song song
3. Skip test không cần thiết

```bash
# Chạy nhanh
npm run test:quick

# Chạy parallel
npm test -- --workers=4

# Skip test
npm test -- --grep "not @slow"
```

### Q4: Làm sao để debug test fail?

**A**:
1. Chạy `npm run test:debug`
2. Xem video test: `test-results/`
3. Xem logs: `test-results/logs/`
4. Dùng `--headed` để thấy browser

```bash
npm test -- --headed --reporter=list
```

### Q5: Làm sao để add test mới?

**A**:
1. Tạo file `tests/my_feature.spec.ts` (TypeScript)
2. Hoặc `examples_python/test_my_feature.py` (Python)
3. Viết test
4. Chạy `npm test` hoặc `pytest`

### Q6: Làm sao để tích hợp GitHub Actions?

**A**:
1. Push file `.github/workflows/playwright-ci.yml`
2. Đi GitHub Settings → Actions → Enable
3. Lần push tiếp theo sẽ tự chạy

```bash
git add .github/workflows/playwright-ci.yml
git commit -m "Add CI/CD workflow"
git push
```

### Q7: Làm sao để gửi kết quả đến Slack?

**A**:
1. Lấy Slack webhook: https://slack.com/apps
2. Add vào GitHub Secrets: `SLACK_WEBHOOK`
3. Workflow sẽ tự gửi kết quả

### Q8: Làm sao để fix test flaky?

**A**:
1. Thêm wait time: `await page.wait_for_selector(selector)`
2. Tăng timeout: `{ timeout: 10000 }`
3. Add retry: `retries: 2`
4. Xem trace file để debug

---

## 📞 Cần Giúp?

**Kiểm tra tài liệu khác**:
- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Hướng dẫn cài đặt chi tiết
- [HYBRID_FRAMEWORK_GUIDE.md](HYBRID_FRAMEWORK_GUIDE.md) - Framework hybrid
- [CI_CD_TEST_SUITES_GUIDE.md](CI_CD_TEST_SUITES_GUIDE.md) - CI/CD
- [FAQ_TROUBLESHOOTING.md](FAQ_TROUBLESHOOTING.md) - FAQ
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Quick reference

**Dòng lệnh nhanh**:
```bash
npm run setup:python    # Cài Python
npm test                # Chạy test
npm run test:debug      # Debug test
npm run test:quick      # Test nhanh
npm run test:report     # Xem report
```

---

**Phiên bản**: 1.0.0  
**Cập nhật**: 20/01/2026  
**Tác giả**: Automation Team  
**Ngôn ngữ**: Tiếng Việt
