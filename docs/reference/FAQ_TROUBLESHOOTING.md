# Framework Hybrid: Python + TypeScript - FAQ & Troubleshooting

## ❓ Frequently Asked Questions

### Setup & Installation

**Q1: Tôi cần cài đặt cả Python và Node.js không?**
```
A: Có, nếu muốn dùng cả hai ngôn ngữ:
   - Node.js: Cho TypeScript & Playwright
   - Python 3.8+: Cho Python utilities
```

**Q2: Cách nào install nhanh nhất?**
```bash
npm install                    # TypeScript (Node packages)
npx playwright install         # Browsers
npm run setup:python          # Python packages (pip install -r requirements.txt)
```

**Q3: Cần cấu hình gì thêm?**
```
A: Tối thiểu không cần gì:
   - playwright.config.ts ✓ (sẵn có)
   - tsconfig.json ✓ (sẵn có)
   - pytest.ini ✓ (vừa tạo)
   - requirements.txt ✓ (vừa tạo)
```

### Running Tests

**Q4: Chạy cả hai loại test cùng lúc?**
```bash
npm run test:all    # Chạy TypeScript + Python tests
```

**Q5: Chạy từng loại riêng?**
```bash
npm test            # TypeScript only
npm run test:python # Python only
```

**Q6: Chạy test cụ thể?**
```bash
# TypeScript
npm test -- tests/ui/google-search.spec.ts

# Python
pytest examples_python/01_login_example.py -v
pytest examples_python -k "login" -v
```

**Q7: Debug test?**
```bash
# TypeScript debug
npm run test:debug

# Python debug
pytest examples_python/01_login_example.py -v --pdb
```

### Writing Tests

**Q8: Tôi nên viết test bằng Python hay TypeScript?**
```
A: Sử dụng:
   - TypeScript: UI automation (Playwright test runner)
   - Python: Standalone scripts, utilities, data generation
```

**Q9: Cách tạo test Python mới?**
```bash
# Copy template
cp examples_python/01_login_example.py examples_python/my_test.py

# Edit file
code examples_python/my_test.py

# Run
pytest examples_python/my_test.py -v
```

**Q10: Cách tạo test TypeScript mới?**
```bash
# Copy existing
cp tests/ui/google-search.spec.ts tests/ui/my-test.spec.ts

# Edit file
code tests/ui/my-test.spec.ts

# Run
npm test -- tests/ui/my-test.spec.ts
```

### Using Utilities

**Q11: Dùng Python data generator từ TypeScript?**
```typescript
// Option 1: Import từ JSON (nếu export từ Python)
const data = require('../test-data/generated.json');

// Option 2: Chạy Python script từ TypeScript
import { execSync } from 'child_process';
const result = execSync('python script.py');
```

**Q12: Dùng TypeScript utilities từ Python?**
```python
# A: Không trực tiếp, nhưng có thể:
# - Chạy Node script từ Python
# - Hoặc sử dụng shared JSON test data files
```

**Q13: Sử dụng BasePage từ Python?**
```python
from python_utils import BasePage

class LoginPage(BasePage):
    def __init__(self, page):
        super().__init__(page)
        self.EMAIL = 'input[type="email"]'
    
    async def login(self, email, password):
        await self.fill(self.EMAIL, email)
        # ...
```

**Q14: Generate test data?**
```python
from python_utils import DataGenerator

# User data
user = DataGenerator.user_data()

# Product data
product = DataGenerator.product_data()

# Multiple users
users = [DataGenerator.user_data() for _ in range(5)]
```

### Logging & Debugging

**Q15: Setup logging?**
```python
from python_utils import Logger

logger = Logger()
logger.info('Test started')
logger.error('Something failed')
```

**Q16: Logs ở đâu?**
```
TypeScript: test-results/html-report/
Python: test-results/logs/test_TIMESTAMP.log
```

**Q17: Thay đổi log level?**
```python
# Python
logger.debug('Debug message')      # chi tiết nhất
logger.info('Info message')
logger.warn('Warning message')
logger.error('Error message')      # quan trọng nhất
```

### Performance & Optimization

**Q18: Chạy tests nhanh hơn?**
```bash
# TypeScript - parallel workers
npm test -- --workers=4

# Python - parallel execution
pytest examples_python -n auto

# Cả hai
npm test -- --workers=4 & pytest examples_python -n auto
```

**Q19: Test retry?**
```python
from python_utils import retry

result = await retry(
    some_function,
    max_retries=3,
    delay_ms=1000
)
```

**Q20: Wait for elements?**
```python
from python_utils import BasePage

page = BasePage(playwright_page)
await page.wait_for_element('.selector')
await page.wait_for_network_idle()
```

### Troubleshooting

**Q21: "ModuleNotFoundError: No module named 'python_utils'"**
```bash
# Giải pháp 1: Run từ project root
cd d:\playwright-automation
pytest examples_python -v

# Giải pháp 2: Set PYTHONPATH
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
pytest examples_python -v

# Giải pháp 3: Run as module
python -m pytest examples_python -v
```

**Q22: "Playwright browser not installed"**
```bash
# Cài browsers
npx playwright install

# Hoặc Python version
python -m playwright install
```

**Q23: "TypeError: object is not iterable"**
```python
# Kiểm tra async function
async def test():
    result = await async_function()  # ✓ Correct
    # NOT: result = async_function()  ✗ Wrong

# Run test
pytest examples_python/test.py -v
```

**Q24: "Port already in use"**
```bash
# Kiểm tra port
netstat -ano | findstr :3000

# Terminate process
taskkill /PID <PID> /F

# Hoặc change port trong .env
BASE_URL=http://localhost:3001
```

**Q25: "timeout exceeded"**
```python
# Tăng timeout
await page.wait_for_element('.selector', timeout=60000)  # 60 seconds

# Hoặc check selector
assert await page.is_visible('.selector')
```

### CI/CD Integration

**Q26: Chạy trên Jenkins/GitHub Actions?**
```yaml
# GitHub Actions example
- name: Install dependencies
  run: npm install && npm run setup:python && npx playwright install

- name: Run tests
  run: npm run test:all

- name: Upload reports
  uses: actions/upload-artifact@v2
  with:
    name: test-results
    path: test-results/
```

**Q27: Docker setup?**
```dockerfile
FROM mcr.microsoft.com/playwright:v1.40.0-focal

# Install Node packages
RUN npm install

# Install Python packages
RUN pip install -r requirements.txt

# Run tests
CMD ["npm", "run", "test:all"]
```

### Advanced Topics

**Q28: Custom assertions?**
```python
from python_utils import CustomAssertions

await CustomAssertions.assert_element_visible(page, '.selector')
await CustomAssertions.assert_text_equals(page, 'h1', 'Title')
CustomAssertions.assert_true(condition)
```

**Q29: Performance monitoring?**
```python
from python_utils.helpers import wait_until

def page_loaded():
    return await page.evaluate('document.readyState') == 'complete'

wait_until(page_loaded, timeout_seconds=10)
```

**Q30: Test data export/import?**
```python
import json
from python_utils import DataGenerator

# Generate & export
data = {
    'users': [DataGenerator.user_data() for _ in range(3)],
    'products': [DataGenerator.product_data() for _ in range(2)]
}

with open('test-data/generated.json', 'w') as f:
    json.dump(data, f)

# Import in TypeScript
const data = require('./test-data/generated.json');
```

## 🔗 Quick Links

- **Setup Guide**: [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **Hybrid Framework**: [HYBRID_FRAMEWORK_GUIDE.md](HYBRID_FRAMEWORK_GUIDE.md)
- **Python Utils**: [PYTHON_UTILS_README.md](PYTHON_UTILS_README.md)
- **Framework Changes**: [FRAMEWORK_MODIFICATIONS.md](FRAMEWORK_MODIFICATIONS.md)

## 🚀 Common Commands Cheat Sheet

```bash
# Setup
npm install && npm run setup:python && npx playwright install

# Run tests
npm test                    # TS only
npm run test:python        # Python only
npm run test:all           # Both

# Specific tests
npm test -- tests/ui/google-search.spec.ts
pytest examples_python/01_login_example.py -v

# Debug
npm run test:debug
pytest examples_python -v --pdb

# Formatting
npm run format && npm run format:python

# Linting
npm run lint && npm run lint:python

# Cleanup
rm -rf test-results/*.log node_modules dist .pytest_cache
```

## ✅ Checklist: Framework Health

- [ ] Node.js installed: `node --version`
- [ ] Python installed: `python --version`
- [ ] Dependencies: `npm install && npm run setup:python`
- [ ] Playwright browsers: `npx playwright install`
- [ ] First test runs: `npm test`
- [ ] Python test runs: `npm run test:python`
- [ ] All tests pass: `npm run test:all`

## 📞 Support

For issues or questions:
1. Check this FAQ first
2. Review relevant documentation file
3. Check error messages carefully
4. Try minimal reproducible example
5. Check browser/framework versions

---

**Framework Status**: ✅ Ready for production use with Python + TypeScript
