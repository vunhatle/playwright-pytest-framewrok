# Hướng Dẫn Chạy Tests - Playwright Automation Framework

## 📋 Tổng Quan

Framework này được thiết kế với **hybrid architecture**:
- **UI Tests**: TypeScript + Playwright (`tests/ui/`)
- **Backend Tests**: Python + Playwright + pytest (`tests_python/`)

---

## 🚀 Setup Ban Đầu

### 1. Cài Đặt Dependencies

#### Node.js Dependencies (cho UI tests)
```bash
npm install
```

#### Python Dependencies (cho Backend tests)
```bash
# Kích hoạt virtual environment (nếu có)
.venv\Scripts\activate   # Windows
source .venv/bin/activate  # Linux/Mac

# Cài đặt packages
pip install -r requirements.txt
```

#### Playwright Browsers
```bash
# Cài browsers cho TypeScript
npx playwright install

# Cài browsers cho Python
python -m playwright install chromium
```

---

## 🎯 Chạy UI Tests (TypeScript)

### Tất Cả UI Tests
```bash
# Chạy tất cả UI tests
npm run test:ui

# Hoặc dùng playwright command trực tiếp
npx playwright test tests/ui/
```

### Chạy Test File Cụ Thể
```bash
# Google Search tests
npx playwright test tests/ui/google-search.spec.ts

# Form tests
npx playwright test tests/ui/form-and-input-tests.spec.ts

# Modal tests
npx playwright test tests/ui/modals-and-interactive-elements.spec.ts

# Table tests
npx playwright test tests/ui/table-and-data-grid.spec.ts
```

### Chạy Với Options

#### Headed Mode (xem browser)
```bash
npx playwright test tests/ui/ --headed
```

#### Debug Mode
```bash
npx playwright test tests/ui/ --debug
```

#### UI Mode (interactive)
```bash
npx playwright test tests/ui/ --ui
```

#### Specific Browser
```bash
npx playwright test tests/ui/ --project=chromium
npx playwright test tests/ui/ --project=firefox
npx playwright test tests/ui/ --project=webkit
```

#### Parallel Execution
```bash
# Chạy song song với 4 workers
npx playwright test tests/ui/ --workers=4
```

### Xem Report
```bash
# Xem HTML report sau khi chạy
npx playwright show-report
```

---

## 🐍 Chạy Backend Tests (Python)

### ⚠️ Điều Kiện Tiên Quyết

**Backend tests cần API server đang chạy!**

#### Option 1: Mock API Server (để test)
```bash
# Start mock server (trong terminal riêng)
python mock_server.py

# Server sẽ chạy tại: http://localhost:3000
# API docs: http://localhost:3000/docs
```

#### Option 2: Real Backend Server
```bash
# Start backend server thật của bạn
# Ví dụ:
npm run dev        # hoặc
python app.py      # hoặc
docker-compose up  # tùy setup
```

### Tất Cả Backend Tests
```bash
# Chạy tất cả Python tests
pytest tests_python/

# Với verbose output
pytest tests_python/ -v

# Với output và no capture
pytest tests_python/ -v -s
```

### Chạy Test Suite Cụ Thể

#### API Tests
```bash
# Tất cả API tests
pytest tests_python/api/ -v

# Chỉ basic API tests
pytest tests_python/api/test_api_basic.py -v

# Chỉ CRUD tests
pytest tests_python/api/test_crud_operations.py -v

# Chỉ authentication tests
pytest tests_python/api/test_authentication_security.py -v
```

#### Database Tests
```bash
# Tất cả database tests
pytest tests_python/database/ -v

# Chỉ CRUD database tests
pytest tests_python/database/test_database_crud.py -v
```

#### Integration Tests
```bash
# Tất cả integration tests
pytest tests_python/integration/ -v

# Chỉ E2E tests
pytest tests_python/integration/test_end_to_end.py -v
```

### Chạy Test Class Hoặc Test Cụ Thể
```bash
# Chạy 1 test class
pytest tests_python/api/test_api_basic.py::TestAPIBasic -v

# Chạy 1 test function
pytest tests_python/api/test_api_basic.py::TestAPIBasic::test_api_endpoints_data_driven -v
```

### Chạy Với Markers
```bash
# Chỉ API tests
pytest -m api -v

# Chỉ database tests
pytest -m database -v

# Chỉ integration tests
pytest -m integration -v

# Smoke tests
pytest -m smoke -v

# Critical tests
pytest -m critical -v
```

### Options Hữu Ích

#### Parallel Execution
```bash
# Chạy song song với 4 processes
pytest tests_python/ -n 4
```

#### Stop on First Failure
```bash
pytest tests_python/ -x
```

#### Run Last Failed Tests
```bash
pytest tests_python/ --lf
```

#### Show Test Output
```bash
pytest tests_python/ -v -s
```

#### Generate HTML Report
```bash
# Cài pytest-html nếu chưa có
pip install pytest-html

# Chạy với HTML report
pytest tests_python/ --html=report.html --self-contained-html
```

---

## 🔧 Configuration

### Environment Config

Edit `tests_python/conftest.py` để config environment:

```python
@pytest.fixture(scope="session")
def env_config() -> Dict[str, Any]:
    return {
        'name': 'development',
        'baseURL': 'http://localhost:3000',       # Web app URL
        'apiBaseURL': 'http://localhost:3000/api', # API URL
        'database': {
            'host': 'localhost',
            'port': 3306,
            'user': 'your_db_user',
            'password': 'your_db_password',
            'database': 'your_db_name'
        }
    }
```

### Playwright Config

Edit `playwright.config.ts` để config UI tests:
- Base URL
- Timeout settings
- Browser options
- Screenshot/video settings

### Pytest Config

Edit `pytest.ini` để config Python tests:
- Test paths
- Markers
- Output options
- Asyncio mode

---

## 📊 Chạy Tất Cả Tests

### Sequential (lần lượt)
```bash
# UI tests trước
npx playwright test tests/ui/

# Sau đó API tests
pytest tests_python/
```

### Package Script
```bash
# Chạy cả UI và Python tests
npm run test:all
```

---

## 🐛 Debugging

### UI Tests
```bash
# Debug mode
npx playwright test tests/ui/ --debug

# Chạy 1 test với inspector
npx playwright test tests/ui/google-search.spec.ts --debug

# Codegen (record tests)
npx playwright codegen https://www.google.com
```

### Python Tests
```bash
# Với pdb debugger
pytest tests_python/api/ -v -s --pdb

# Stop on first error
pytest tests_python/api/ -x

# Show full traceback
pytest tests_python/api/ -v --tb=long

# Show local variables on failure
pytest tests_python/api/ -l
```

---

## 📁 Cấu Trúc Tests

```
tests/
├── ui/                          # UI Tests (TypeScript)
│   ├── google-search.spec.ts
│   ├── form-and-input-tests.spec.ts
│   ├── modals-and-interactive-elements.spec.ts
│   └── table-and-data-grid.spec.ts
│
tests_python/                    # Backend Tests (Python)
├── conftest.py                  # Fixtures & config
├── api/
│   ├── test_api_basic.py        # Basic API tests
│   ├── test_crud_operations.py  # CRUD operations
│   └── test_authentication_security.py  # Auth tests
├── database/
│   └── test_database_crud.py    # Database tests
└── integration/
    └── test_end_to_end.py       # E2E integration tests
```

---

## ✅ Checklist Trước Khi Chạy Tests

### UI Tests
- [x] `npm install` đã chạy
- [x] `npx playwright install` đã chạy
- [x] Website/app target đang accessible

### Backend Tests
- [x] `pip install -r requirements.txt` đã chạy
- [x] `python -m playwright install` đã chạy
- [x] **API server đang chạy** (mock hoặc real)
- [x] Database đã setup (nếu chạy database tests)
- [x] Config trong `conftest.py` đã đúng

---

## 🎓 Tips & Best Practices

### 1. Chạy Subset Tests Khi Develop
```bash
# Chỉ chạy tests liên quan
pytest tests_python/api/test_api_basic.py -v

# Hoặc dùng markers
pytest -m smoke -v
```

### 2. Use Watch Mode (Development)
```bash
# Python: chạy lại failed tests
pytest tests_python/ --lf -v
```

### 3. Parallel Execution Cho Speed
```bash
# UI tests
npx playwright test tests/ui/ --workers=4

# Python tests
pytest tests_python/ -n 4
```

### 4. Generate Reports
```bash
# UI tests HTML report
npx playwright test tests/ui/
npx playwright show-report

# Python HTML report
pytest tests_python/ --html=report.html --self-contained-html
```

### 5. CI/CD Integration
```bash
# Headless mode
npx playwright test tests/ui/ --reporter=list

# JUnit XML cho CI
pytest tests_python/ --junitxml=results.xml
```

---

## 🆘 Troubleshooting

### UI Tests Fail

**Lỗi: "Browser not found"**
```bash
# Solution: Install browsers
npx playwright install
```

**Lỗi: "Timeout exceeded"**
- Check network connection
- Increase timeout trong `playwright.config.ts`
- Check if target website is accessible

### Python Tests Fail

**Lỗi: "Connection refused"**
- Check API server đang chạy: http://localhost:3000
- Start mock server: `python mock_server.py`

**Lỗi: "Database connection failed"**
- Check database đang chạy
- Verify credentials trong `conftest.py`
- Check host/port configuration

**Lỗi: "Module not found"**
```bash
# Solution: Reinstall dependencies
pip install -r requirements.txt
```

---

## 📞 Quick Commands Reference

| Task | Command |
|------|---------|
| All UI tests | `npx playwright test tests/ui/` |
| All Python tests | `pytest tests_python/` |
| UI headed mode | `npx playwright test tests/ui/ --headed` |
| UI debug | `npx playwright test tests/ui/ --debug` |
| Python verbose | `pytest tests_python/ -v -s` |
| Parallel UI | `npx playwright test tests/ui/ --workers=4` |
| Parallel Python | `pytest tests_python/ -n 4` |
| Start mock server | `python mock_server.py` |
| UI report | `npx playwright show-report` |
| Collect tests only | `pytest tests_python/ --collect-only` |

---

## 🎉 Happy Testing!

Nếu gặp vấn đề, check:
1. Dependencies đã install chưa
2. Server/database đang chạy chưa
3. Config URLs đúng chưa
4. Playwright browsers đã install chưa

**Mock API Server**: http://localhost:3000
**API Docs**: http://localhost:3000/docs
