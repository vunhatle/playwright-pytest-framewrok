# Playwright Automation Framework

## 🎯 Professional Enterprise-Grade Testing Framework

This is a fully professional, enterprise-ready Playwright automation testing framework with:

### ✨ Key Features

#### 🌍 Multi-Environment Support
- **Dev, Staging, Production** configurations
- Environment-specific settings (baseURL, database, timeouts)
- Easy switching via `NODE_ENV` variable

#### 🗄️ Database Integration  
- **MySQL Connection Pooling** with configurable limits
- Per-environment pool configuration
- Query execution utilities
- Transaction support

#### 📊 Data-Driven Testing
- **CSV file support** for test data
- Data filtering and grouping
- Unique value extraction
- Bulk test case generation

#### 🌐 Multi-Browser Testing
- Chromium, Firefox, WebKit
- Mobile Chrome & Mobile Safari
- Custom launch arguments

#### 🗣️ Multi-Language Support (i18n)
- **English, Vietnamese, Japanese** built-in
- Easy to add new languages

#### 📝 Page Object Model (POM)
- **BasePage** class with 30+ utility methods
- Type-safe page interactions

#### 🔌 API Testing
- Full HTTP client (GET, POST, PUT, DELETE, PATCH)
- Request/response handling

#### 📊 Advanced Reporting
- HTML, JSON, JUnit XML reports
- Screenshots on failure
- Video recordings on failure

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers
npm run install:drivers

# Run tests
npm test
```

## 📋 Available Commands

```bash
npm test                # All tests
npm run test:ui         # UI tests
npm run test:api        # API tests
npm run test:dev        # Development environment
npm run test:staging    # Staging environment
npm run test:prod       # Production environment
npm run test:chrome     # Chromium browser
npm run test:firefox    # Firefox browser
npm run test:webkit     # Safari browser
npm run test:headed     # See browser
npm run test:debug      # Debug mode
npm run test:ui-mode    # Interactive UI
npm run test:report     # View HTML report
npm run lint            # Type checking
npm run format          # Format code
```

## 📁 Project Structure

```
├── config/              # Configuration files
│   ├── environments.ts  # Dev/Staging/Prod configs
│   ├── database.ts      # MySQL pool setup
│   └── i18n.ts          # Multi-language support
├── pages/               # Page Object Models
│   └── base-page.ts     # Base page class
├── fixtures/            # Test fixtures
├── constants/           # Test constants
├── utils/               # Utility functions
│   ├── csv-reader.ts    # CSV data reader
│   ├── helpers.ts       # Helper functions
│   └── api-client.ts    # HTTP client
├── tests/               # Test files
│   ├── ui/              # UI tests
│   └── api/             # API tests
├── test-data/           # CSV test data
└── test-results/        # Test reports
```

## 🔧 Configuration

### Environments

Edit `config/environments.ts` to configure dev, staging, prod with:
- Base URLs
- Database credentials
- Connection pool settings
- Timeouts and retries

Use environment: `NODE_ENV=staging npm test`

### Database

Configure MySQL connections with connection pooling. See `config/database.ts` for query examples.

### Languages (i18n)

Add translations in `config/i18n.ts` for multiple languages (EN, VI, JA by default).

### Data-Driven Testing

Create CSV files in `test-data/` folder and use `readCSVFile()` utility.

## 💡 Writing Tests

### UI Test Example
```typescript
import { test, expect } from './fixtures/test-fixtures';
import { BasePage } from './pages/base-page';

test('User login', async ({ page, envConfig }) => {
  await page.goto(envConfig.baseURL);
  await page.fill('input[name="email"]', 'user@test.com');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

### API Test Example
```typescript
import { test, expect } from './fixtures/test-fixtures';

test('Get users API', async ({ request, envConfig }) => {
  const response = await request.get(`${envConfig.apiBaseURL}/api/users`);
  expect(response.status()).toBe(200);
});
```

### Data-Driven Test Example
```typescript
import { readCSVFile } from './utils/csv-reader';

const testData = await readCSVFile('test-data/users.csv');
testData.forEach(data => {
  test(`Login as ${data.email}`, async ({ page }) => {
    // Test implementation
  });
});
```

## 📊 Reports

Test reports are generated in `test-results/`:
- **HTML Report**: `test-results/html-report/index.html`
- **JSON Report**: `test-results/results.json`
- **JUnit XML**: `test-results/junit.xml`

View report: `npm run test:report`

## 🐛 Troubleshooting

### Tests timeout
- Increase timeout in environment config
- Use `waitForNetworkIdle()` for async operations

### Database connection fails
- Verify credentials in `.env`
- Check database server is running

### Selectors not found
- Verify selectors with browser DevTools
- Add proper waits before interactions

## 📚 Documentation

📖 **[Complete Documentation Index](docs/README.md)** - Start here for all documentation

### Quick Links:
- **[Testing Guide](docs/getting-started/TESTING_GUIDE.md)** - How to run UI and API tests
- **[Setup Guide](docs/guides/SETUP_GUIDE.md)** - Installation and setup
- **[Hybrid Framework Guide](docs/guides/HYBRID_FRAMEWORK_GUIDE.md)** - Architecture overview
- **[Best Practices](docs/best-practices/TESTING_BEST_PRACTICES.md)** - Testing guidelines
- **[FAQ & Troubleshooting](docs/reference/FAQ_TROUBLESHOOTING.md)** - Common issues

### Documentation Structure:
```
docs/
├── getting-started/    # Quick start guides
├── guides/            # Detailed guides
├── migration/         # Migration history
├── reports/           # Test reports
├── best-practices/    # Guidelines
├── ci-cd/            # CI/CD setup
└── reference/        # Quick references
```

## 📋 Best Practices

1. Use Page Object Model for UI tests
2. Use CSV for data-driven testing
3. Configure environments per deployment
4. Wait properly (no hard waits)
5. Add screenshots on failure
6. Use meaningful test names
7. Group tests with `describe`
8. Handle errors gracefully
9. Use fixtures for setup/teardown
10. Leverage i18n for multi-language testing

See **[Testing Best Practices](docs/best-practices/TESTING_BEST_PRACTICES.md)** for detailed guidelines.

## 🤝 Contributing

1. Follow existing code structure
2. Use TypeScript strictly
3. Write descriptive test names
4. Update documentation
5. Test changes locally

## 📄 License

MIT

---

**Happy Testing! 🚀**
