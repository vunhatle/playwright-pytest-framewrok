# Framework Hybrid: Python + TypeScript Playwright

## 🎯 Tổng Quan

Framework này hỗ trợ 2 ngôn ngữ:
- **TypeScript**: Playwright test chính (tất cả tests hiện tại)
- **Python**: Common utilities, data generators, helper functions

## 📁 Cấu Trúc

```
playwright-automation/
├── tests/                          # TypeScript tests
│   ├── ui/                        # UI tests (TS)
│   ├── api/                       # API tests (TS)
│   ├── database/                  # Database tests (TS)
│   └── integration/               # Integration tests (TS)
│
├── python_utils/                  # Python utilities library
│   ├── __init__.py
│   ├── logger.py
│   ├── helpers.py
│   ├── page_base.py
│   ├── assertions.py
│   └── data_generators.py
│
├── examples_python/               # Python examples
│   ├── 01_login_example.py
│   ├── 02_search_example.py
│   ├── 03_form_example.py
│   ├── 04_data_driven_example.py
│   └── 05_logger_helpers_example.py
│
├── ts_python_bridge/              # Cầu nối TS-Python (TỰA CHỌN)
│   ├── python_runner.ts
│   └── data_sync.py
│
├── playwright.config.ts           # Playwright config (TypeScript)
├── package.json                   # Dependencies TypeScript
├── tsconfig.json                  # TypeScript config
├── pytest.ini                     # Pytest config (NEW)
├── requirements.txt               # Python dependencies (NEW)
└── README.md                      # Main documentation
```

## ⚙️ Những Thay Đổi Cần Làm

### 1. Tạo `pytest.ini` - Config cho Python tests

```ini
[pytest]
testpaths = examples_python
python_files = *_example.py *_test.py
python_classes = Test*
python_functions = test_*
addopts = 
    -v
    --tb=short
    --capture=no
asyncio_mode = auto
```

### 2. Tạo `requirements.txt` - Python dependencies

```
playwright>=1.40.0
pytest>=7.4.0
pytest-asyncio>=0.21.0
pytest-xdist>=3.5.0
python-dotenv>=1.0.0
faker>=20.0.0
```

### 3. Update `package.json` - Thêm script Python

```json
{
  "scripts": {
    // ... existing TypeScript scripts
    "test:python": "pytest examples_python -v",
    "test:python:watch": "pytest examples_python -v --lf",
    "test:all": "npm run test && npm run test:python",
    "lint:python": "flake8 python_utils examples_python",
    "format:python": "black python_utils examples_python"
  }
}
```

### 4. Tạo `.env.template` - Environment template (NẾU CẦN)

```env
# Node.js / TypeScript
NODE_ENV=dev
PLAYWRIGHT_HEADLESS=false

# Python
PYTHON_LOG_LEVEL=DEBUG
PYTHON_ENV=dev
```

### 5. Update `README.md` - Thêm section Python

## 📦 Installation & Setup

### TypeScript (Hiện tại)
```bash
npm install
npx playwright install
```

### Python (NEW)
```bash
# Cách 1: Chỉ Python
pip install -r requirements.txt

# Cách 2: Cả hai
npm install && pip install -r requirements.txt
```

## 🚀 Chạy Tests

### TypeScript
```bash
npm test                    # Tất cả tests
npm run test:ui            # Chỉ UI tests
npm run test:api           # Chỉ API tests
npm run test:chrome        # Chrome browser
```

### Python
```bash
pytest examples_python -v
pytest examples_python::01_login_example -v
pytest examples_python -k "login" -v
```

### Cả Hai
```bash
npm run test:all           # Chạy TS + Python
```

## 🔄 Workflow: Dùng Python Utils Từ TypeScript

### Option A: Import dữ liệu từ Python (Advanced)

**Step 1**: Tạo file `ts_python_bridge/data_sync.py`

```python
# Xuất dữ liệu từ Python sang JSON
import json
from python_utils.data_generators import DataGenerator

def generate_and_export_test_data():
    data = {
        'users': [DataGenerator.user_data() for _ in range(5)],
        'products': [DataGenerator.product_data() for _ in range(3)],
        'orders': [DataGenerator.order_data() for _ in range(2)],
    }
    
    with open('test-data/generated-data.json', 'w') as f:
        json.dump(data, f, indent=2)

if __name__ == '__main__':
    generate_and_export_test_data()
    print('✓ Test data generated!')
```

**Step 2**: Tạo TypeScript utility để đọc dữ liệu

```typescript
// utils/python-data-loader.ts
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export async function generatePythonTestData() {
  // Chạy script Python
  execSync('python ts_python_bridge/data_sync.py');
  
  // Đọc dữ liệu đã tạo
  const dataPath = path.join(process.cwd(), 'test-data', 'generated-data.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  return data;
}
```

**Step 3**: Sử dụng trong TypeScript tests

```typescript
import { test } from '@fixtures/test-fixtures';
import { generatePythonTestData } from '@utils/python-data-loader';

test.describe('Data-Driven Tests from Python', () => {
  test('use generated user data', async ({ page }) => {
    const data = await generatePythonTestData();
    const firstUser = data.users[0];
    
    // Use user data in test
    console.log(`Testing with user: ${firstUser.email}`);
  });
});
```

### Option B: Gọi Python Script Trực Tiếp

```typescript
import { execSync } from 'child_process';

export function generateRandomUser() {
  const result = execSync(
    'python -c "from python_utils import DataGenerator; import json; print(json.dumps(DataGenerator.user_data()))"',
    { encoding: 'utf-8' }
  );
  return JSON.parse(result);
}
```

## 📋 Checklist Integraton

### Required Changes:
- [ ] Tạo `pytest.ini`
- [ ] Tạo `requirements.txt`
- [ ] Update `package.json` với Python scripts
- [ ] Tạo hoặc update `.env.template`
- [ ] Update `README.md` với Python instructions

### Optional (Advanced):
- [ ] Tạo `ts_python_bridge/` folder
- [ ] Setup data sync TS ↔ Python
- [ ] Setup CI/CD cho cả TS + Python

## 🔧 Cách Dùng Python Utils Từ Các Nơi

### 1. Standalone Python Tests
```bash
python examples_python/01_login_example.py
```

### 2. Pytest Framework
```bash
pytest examples_python -v
```

### 3. Từ TypeScript (via file)
```typescript
const data = require('./test-data/generated-data.json');
```

### 4. Từ TypeScript (via subprocess)
```typescript
execSync('python data_generator.py');
```

## 📝 Convention & Best Practices

### Python Tests
- Đặt ở `examples_python/` hoặc `tests/python/`
- Tên file: `*_example.py` hoặc `*_test.py`
- Chạy: `pytest` hoặc `python file.py`

### TypeScript Tests
- Đặt ở `tests/{ui,api,database,integration}/`
- Tên file: `*.spec.ts`
- Chạy: `npm test`

### Shared Utils
- **Python**: `python_utils/`
- **TypeScript**: `utils/`

### Test Data
- **Từ Python Generator**: `python_utils/data_generators.py`
- **Từ TypeScript**: `constants/test-data.ts`
- **Exported JSON**: `test-data/`

## 🚀 Next Steps

1. **Immediate**:
   - ✅ Tạo `pytest.ini`
   - ✅ Tạo `requirements.txt`
   - ✅ Update `package.json`

2. **Short-term**:
   - Setup Python CI/CD pipeline
   - Tạo Python database utilities
   - Thêm Python API client

3. **Long-term**:
   - Setup TS ↔ Python data sync
   - Unified reporting (TS + Python)
   - Shared test result dashboard

## ❓ FAQs

**Q: Có thể chạy TS + Python test cùng lúc không?**
A: Có, dùng `npm run test:all` hoặc run riêng rồi merge reports

**Q: Python utils có thể import trong TS không?**
A: Không trực tiếp, nhưng có thể chạy Python script từ TS

**Q: Nên dùng Python hay TypeScript?**
A: 
- TypeScript: UI automation (Playwright native)
- Python: Common utilities, data generation

**Q: Cần thay đổi playwright.config.ts?**
A: Không, config hiện tại vẫn OK. Chỉ cần thêm pytest config

## 📚 Resources

- [Pytest Documentation](https://docs.pytest.org/)
- [Playwright Python](https://playwright.dev/python/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Status**: Framework sẵn sàng hỗ trợ Python + TypeScript ✅
