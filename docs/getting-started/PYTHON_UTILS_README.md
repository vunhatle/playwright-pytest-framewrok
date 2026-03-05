# Python Utilities for Playwright Automation

Bộ công cụ Python hoàn chỉnh để tự động hóa UI testing với Playwright.

## Cấu trúc Thư mục

```
python_utils/           # Core utilities library
├── __init__.py         # Package exports
├── logger.py           # Logging utilities
├── helpers.py          # Helper functions (async & sync)
├── page_base.py        # Base page object class
├── assertions.py       # Custom assertions
└── data_generators.py  # Test data generation

examples_python/        # Example test cases
├── 01_login_example.py          # Login page testing
├── 02_search_example.py         # Search functionality
├── 03_form_example.py           # Form filling and validation
├── 04_data_driven_example.py    # Data-driven testing
└── 05_logger_helpers_example.py # Logger and helpers usage
```

## Installation

```bash
# Install Playwright
pip install playwright

# Install browser binaries
playwright install chromium

# Optional: for async/await support
pip install asyncio
```

## Cách Sử Dụng

### 1. Logger - Ghi lại logs

```python
from python_utils import Logger

logger = Logger()

# Basic logging
logger.info('Test started')
logger.debug('Debug message')
logger.warn('Warning message')
logger.error('Error message')

# Logging with context
logger.info('User login', context={
    'email': 'user@example.com',
    'status': 'success'
})
```

### 2. Helpers - Các hàm hỗ trợ

```python
from python_utils import helpers
import asyncio

# Async delay
await helpers.delay(2000)  # Wait 2 seconds

# Retry với exponential backoff
result = await helpers.retry(
    some_async_function,
    max_retries=3,
    delay_ms=1000
)

# Generate random data
email = helpers.generate_random_email()
password = helpers.generate_random_password()
phone = helpers.generate_random_phone()
```

### 3. BasePage - Page Object Model

```python
from python_utils import BasePage

class LoginPage(BasePage):
    EMAIL_INPUT = 'input[type="email"]'
    PASSWORD_INPUT = 'input[type="password"]'
    LOGIN_BUTTON = 'button[type="submit"]'
    
    async def login(self, email: str, password: str):
        await self.fill(self.EMAIL_INPUT, email)
        await self.fill(self.PASSWORD_INPUT, password)
        await self.click(self.LOGIN_BUTTON)

# Usage
login_page = LoginPage(page)
await login_page.goto('https://example.com/login')
await login_page.login('user@example.com', 'password123')
```

### 4. CustomAssertions - Các assertion tuỳ chỉnh

```python
from python_utils import CustomAssertions

# Element assertions
await CustomAssertions.assert_element_visible(page, '.success-message')
await CustomAssertions.assert_element_hidden(page, '.loading')
await CustomAssertions.assert_element_enabled(page, 'button')

# Text assertions
await CustomAssertions.assert_text_content(page, 'h1', 'Welcome')
await CustomAssertions.assert_text_equals(page, '.title', 'Page Title')

# Attribute assertions
await CustomAssertions.assert_has_attribute(page, 'input', 'required')
await CustomAssertions.assert_has_class(page, 'button', 'active')

# Basic assertions
CustomAssertions.assert_equals('actual', 'expected')
CustomAssertions.assert_true(condition, 'Error message')
CustomAssertions.assert_false(condition)
```

### 5. DataGenerator - Tạo dữ liệu test

```python
from python_utils import DataGenerator

# User data
user = DataGenerator.user_data()
print(user)  # {'username': 'user_abc123', 'email': '...', 'password': '...', ...}

# Login data
login = DataGenerator.login_data()

# Contact form data
contact = DataGenerator.contact_data()

# Product data
product = DataGenerator.product_data()

# Order data
order = DataGenerator.order_data()

# Address data
address = DataGenerator.address_data()

# Payment data
payment = DataGenerator.payment_data()

# Multiple search queries
queries = DataGenerator.search_queries(count=5)

# Pagination parameters
pagination = DataGenerator.pagination_data()

# CSV data
csv_data = DataGenerator.csv_data(rows=10, columns=5)
```

## Example Test Cases

### Example 1: Basic Login Test

```python
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, CustomAssertions, DataGenerator

class LoginPage(BasePage):
    EMAIL_INPUT = 'input[type="email"]'
    PASSWORD_INPUT = 'input[type="password"]'
    LOGIN_BUTTON = 'button[type="submit"]'
    
    async def login(self, email: str, password: str):
        await self.fill(self.EMAIL_INPUT, email)
        await self.fill(self.PASSWORD_INPUT, password)
        await self.click(self.LOGIN_BUTTON)

async def test_login():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        login_page = LoginPage(page)
        await login_page.goto('https://example.com/login')
        
        user = DataGenerator.user_data(
            email='test@example.com',
            password='TestPassword123!'
        )
        
        await login_page.login(user['email'], user['password'])
        await login_page.wait_for_url('**/dashboard')
        
        print('✓ Login test passed!')
        await browser.close()

asyncio.run(test_login())
```

### Example 2: Form Validation Test

```python
class RegistrationPage(BasePage):
    FIRST_NAME_INPUT = 'input[name="firstName"]'
    LAST_NAME_INPUT = 'input[name="lastName"]'
    EMAIL_INPUT = 'input[name="email"]'
    PASSWORD_INPUT = 'input[name="password"]'
    REGISTER_BUTTON = 'button[type="submit"]'
    SUCCESS_MESSAGE = '.success-message'
    
    async def fill_registration_form(self, user_data: dict):
        await self.fill(self.FIRST_NAME_INPUT, user_data['firstName'])
        await self.fill(self.LAST_NAME_INPUT, user_data['lastName'])
        await self.fill(self.EMAIL_INPUT, user_data['email'])
        await self.fill(self.PASSWORD_INPUT, user_data['password'])
    
    async def submit_form(self):
        await self.click(self.REGISTER_BUTTON)

async def test_registration():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        reg_page = RegistrationPage(page)
        await reg_page.goto('https://example.com/register')
        
        user_data = DataGenerator.user_data()
        await reg_page.fill_registration_form(user_data)
        await reg_page.submit_form()
        
        await CustomAssertions.assert_element_visible(
            page,
            reg_page.SUCCESS_MESSAGE
        )
        
        print('✓ Registration test passed!')
        await browser.close()

asyncio.run(test_registration())
```

### Example 3: Data-Driven Test

```python
async def test_multiple_searches():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        search_page = SearchPage(page)
        await search_page.goto('https://example.com')
        
        queries = DataGenerator.search_queries(count=5)
        
        for query in queries:
            await search_page.search(query)
            result_count = await search_page.get_result_count()
            
            CustomAssertions.assert_true(
                result_count > 0,
                f'No results for {query}'
            )
            print(f'✓ Search "{query}" - {result_count} results')
        
        await browser.close()

asyncio.run(test_multiple_searches())
```

## BasePage Methods

### Navigation
- `await page.goto(url)` - Navigate to URL
- `await page.get_url()` - Get current URL
- `await page.get_title()` - Get page title

### Interaction
- `await page.click(selector)` - Click element
- `await page.fill(selector, text)` - Fill input
- `await page.select_option(selector, value)` - Select dropdown
- `await page.check_checkbox(selector)` - Check checkbox
- `await page.press_key(key)` - Press keyboard key

### Retrieval
- `await page.get_text(selector)` - Get element text
- `await page.get_all_text(selector)` - Get all element texts
- `await page.get_element_count(selector)` - Count elements
- `await page.get_attribute(selector, attribute)` - Get attribute value
- `await page.is_visible(selector)` - Check if visible

### Waiting
- `await page.wait_for_element(selector)` - Wait for element
- `await page.wait_for_url(url)` - Wait for URL change
- `await page.wait_for_network_idle()` - Wait for network idle

### Screenshots
- `await page.screenshot(path)` - Take screenshot

## Helper Functions

### Async Helpers
- `await delay(ms)` - Wait for duration
- `await retry(fn, max_retries, delay_ms)` - Retry with backoff

### Sync Helpers
- `retry_sync(fn, max_retries, delay_ms)` - Sync retry
- `wait_until(condition, timeout_seconds)` - Wait for condition
- `generate_random_string(length)` - Random string
- `generate_random_email(domain)` - Random email
- `generate_random_phone(country_code)` - Random phone
- `generate_random_password(length)` - Random password

## Running Examples

```bash
# Run specific example
python examples_python/01_login_example.py
python examples_python/02_search_example.py
python examples_python/03_form_example.py
python examples_python/04_data_driven_example.py
python examples_python/05_logger_helpers_example.py
```

## Best Practices

1. **Use BasePage** - Inherit from BasePage để tạo page objects
2. **Generate Test Data** - Sử dụng DataGenerator thay vì hardcode
3. **Use Logger** - Log mọi actions quan trọng
4. **Custom Assertions** - Sử dụng CustomAssertions thay vì plain assert
5. **Retry Mechanism** - Sử dụng retry cho các flaky operations
6. **Wait Strategies** - Sử dụng wait_for_* thay vì fixed delays

## Troubleshooting

### Element not found
- Sử dụng `wait_for_element()` thay vì `click()` ngay
- Kiểm tra lại CSS selector

### Network timeouts
- Sử dụng `wait_for_network_idle()`
- Tăng timeout nếu cần

### Flaky tests
- Sử dụng `retry()` helper
- Thêm proper waits
- Check selectors stability

## License

MIT
