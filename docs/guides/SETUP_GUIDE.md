# Framework Hybrid Setup Guide

## 📋 Quick Setup

### Bước 1: Install Dependencies

#### Option A: TypeScript only (Current)
```bash
npm install
npx playwright install
```

#### Option B: Python only
```bash
pip install -r requirements.txt
```

#### Option C: Cả hai (Recommended)
```bash
# TypeScript
npm install
npx playwright install

# Python
pip install -r requirements.txt
```

### Bước 2: Configure Environment

```bash
# Copy template
cp .env.template .env

# Edit .env (nếu cần)
nano .env  # or code .env
```

### Bước 3: Verify Installation

```bash
# TypeScript
npm run lint

# Python
python -c "import pytest; import playwright; print('✓ All packages installed!')"
```

## 🧪 Chạy Tests

### TypeScript Tests

```bash
# Tất cả tests
npm test

# Specific suite
npm run test:ui
npm run test:api

# Specific browser
npm run test:chrome
npm run test:firefox

# Debug mode
npm run test:debug

# UI mode
npm run test:ui-mode
```

### Python Tests

```bash
# Tất cả Python examples
pytest examples_python -v

# Specific example
pytest examples_python/01_login_example.py -v

# Với marker
pytest examples_python -m login -v

# Watch mode (rerun failed)
pytest examples_python --lf -v

# Parallel execution
pytest examples_python -n auto -v
```

### Cả Hai

```bash
npm run test:all
```

## 📂 Project Structure

```
playwright-automation/
├── tests/                    # TypeScript tests
│   ├── ui/                  # UI tests
│   ├── api/                 # API tests
│   ├── database/            # Database tests
│   └── integration/         # Integration tests
│
├── python_utils/            # Python utilities
│   ├── logger.py           # Logging
│   ├── helpers.py          # Helper functions
│   ├── page_base.py        # Base page class
│   ├── assertions.py       # Custom assertions
│   └── data_generators.py  # Test data generation
│
├── examples_python/         # Python example tests
│   ├── 01_login_example.py
│   ├── 02_search_example.py
│   ├── 03_form_example.py
│   ├── 04_data_driven_example.py
│   └── 05_logger_helpers_example.py
│
├── pages/                   # TS Page Objects
├── fixtures/                # TS Test Fixtures
├── config/                  # Configuration
├── constants/               # Constants
├── utils/                   # TS Utils
│
├── playwright.config.ts     # Playwright config (TS)
├── tsconfig.json           # TypeScript config
├── package.json            # Node dependencies
├── pytest.ini              # Pytest config (NEW)
├── requirements.txt        # Python dependencies (NEW)
└── README.md              # Documentation
```

## 🔧 Development Workflow

### Thêm Utility Function

#### Python
1. Thêm function vào `python_utils/helpers.py` hoặc file phù hợp
2. Update `python_utils/__init__.py` để export
3. Dùng trong tests: `from python_utils import helpers`

#### TypeScript
1. Thêm function vào `utils/helpers.ts`
2. Import: `import { helper } from '@utils/helpers'`

### Tạo New Test

#### Python
```bash
# Tạo file
touch examples_python/new_test.py

# Copy template
cp examples_python/01_login_example.py examples_python/new_test.py

# Edit & run
pytest examples_python/new_test.py -v
```

#### TypeScript
```bash
# Tạo file
touch tests/ui/new.spec.ts

# Copy template từ existing test
# Edit & run
npm test -- tests/ui/new.spec.ts
```

### Generate Test Data

#### Python Approach
```python
from python_utils import DataGenerator

user = DataGenerator.user_data()
product = DataGenerator.product_data()
```

#### TypeScript Approach
```typescript
import { DATA_GENERATORS } from '@constants/test-data';

const user = DATA_GENERATORS.generateUser();
```

## 🐛 Troubleshooting

### Python: Module not found
```bash
# Check Python path
echo $PYTHONPATH

# Add current directory
export PYTHONPATH="${PYTHONPATH}:$(pwd)"

# Or run from root
python -m pytest examples_python -v
```

### Playwright: Browser not installed
```bash
# Install browsers
npx playwright install

# Or Python
python -m playwright install
```

### TypeScript: Import errors
```bash
# Rebuild
npm run lint

# Clear cache
rm -rf node_modules dist
npm install
```

## ✅ Checklist: Framework Configuration

- [ ] `pytest.ini` created ✅
- [ ] `requirements.txt` created ✅
- [ ] Python dependencies installed
- [ ] TypeScript dependencies installed
- [ ] `playwright.config.ts` configured ✅
- [ ] `tsconfig.json` configured ✅
- [ ] `.env` configured
- [ ] Test data accessible
- [ ] Logger working
- [ ] First test passing

## 📚 Documentation

- **Python Utils**: [PYTHON_UTILS_README.md](PYTHON_UTILS_README.md)
- **Hybrid Framework**: [HYBRID_FRAMEWORK_GUIDE.md](HYBRID_FRAMEWORK_GUIDE.md)
- **Playwright TypeScript**: [tests/](tests/)

## 🎯 Next Steps

1. **Immediate**:
   - [ ] Install Python requirements: `pip install -r requirements.txt`
   - [ ] Run test: `pytest examples_python/05_logger_helpers_example.py -v`

2. **Integration**:
   - [ ] Create Python database utilities
   - [ ] Add Python API client
   - [ ] Setup CI/CD for Python tests

3. **Advanced**:
   - [ ] TS ↔ Python data sync
   - [ ] Unified test reporting
   - [ ] Shared test result dashboard

---

**Framework Status**: ✅ Ready for Python + TypeScript hybrid development
