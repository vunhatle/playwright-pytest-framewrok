# 🚀 CI/CD Integration Guide - Test Suites

Complete guide for organizing and running test suites in CI/CD pipelines.

## 📋 Table of Contents

1. [Test Suite Organization](#test-suite-organization)
2. [GitHub Actions Setup](#github-actions-setup)
3. [Jenkins Setup](#jenkins-setup)
4. [Local Development](#local-development)
5. [Test Execution](#test-execution)
6. [Reporting](#reporting)

---

## 🎯 Test Suite Organization

### Suite Types

#### 1. **Smoke Tests** (Quick & Critical)
- **Duration**: 5-10 minutes
- **Trigger**: Every commit
- **Purpose**: Verify core functionality still works
- **Command**: `python run-test-suite.py python-quick`

#### 2. **Full Tests** (Comprehensive)
- **Duration**: 30-45 minutes
- **Trigger**: Every push
- **Purpose**: Complete test coverage
- **Command**: `npm run test:all`

#### 3. **Nightly Tests** (Extensive)
- **Duration**: 2+ hours
- **Trigger**: Scheduled (2 AM UTC)
- **Purpose**: Full browser/env coverage
- **Command**: `npm test` (all browsers)

#### 4. **Integration Tests** (E2E)
- **Duration**: 30-60 minutes
- **Trigger**: Release/scheduled
- **Purpose**: End-to-end workflows
- **Command**: `npm test -- tests/integration`

### Test Groups

```
┌─ Python Tests (5-20 min)
│  ├─ Smoke: 5 min
│  └─ Full: 20 min
│
├─ TypeScript UI Tests (10-30 min)
│  ├─ Chrome only: 10 min
│  ├─ Chrome + Firefox: 25 min
│  └─ All browsers: 30 min
│
├─ TypeScript API Tests (10-15 min)
│  └─ All endpoints: 15 min
│
├─ Database Tests (10-20 min)
│  └─ All queries: 20 min
│
└─ Integration Tests (30-60 min)
   └─ E2E workflows: 60 min
```

---

## 🔌 GitHub Actions Setup

### Files Created

```
.github/workflows/playwright-ci.yml
```

### Workflow Stages

```mermaid
Quick Tests (15 min)
    ↓
├─ Smoke Tests ──→ Pass ✅
│
├─ API Tests ──→ Pass ✅
│
├─ UI Tests (Chrome) ──→ Pass ✅
│
├─ UI Tests (Firefox) ──→ Pass ✅
│
├─ Database Tests ──→ Pass ✅
│
└─ Python Tests ──→ Pass ✅
    ↓
Integration Tests (60 min) - Only on main/schedule
    ↓
Report & Notify
```

### Quick Commands

```bash
# View workflow
git push origin feature-branch

# See results in GitHub Actions tab
# https://github.com/YOUR-ORG/playwright-automation/actions

# Manually trigger
# Go to Actions → Run workflow → Select branch
```

### Configuration

Add GitHub secrets (Settings → Secrets):
```
SLACK_WEBHOOK = https://hooks.slack.com/...
```

---

## 🏗️ Jenkins Setup

### Files Created

```
Jenkinsfile-multi-stage
```

### Installation Steps

1. **Create Pipeline Job**
   ```
   Jenkins → New Item → Pipeline
   Name: "Playwright Automation"
   ```

2. **Configure SCM**
   ```
   Pipeline → Definition → Pipeline script from SCM
   SCM: Git
   Repository URL: <your-repo>
   Branch: */main
   Script path: Jenkinsfile-multi-stage
   ```

3. **Add Parameters**
   ```
   Build Parameterized Job:
   - TEST_SUITE (quick/full/api/ui-chrome/etc)
   - TIMEOUT_MINUTES (default: 60)
   ```

### Running Tests

```bash
# Via Jenkins UI
1. Click "Build with Parameters"
2. Select TEST_SUITE
3. Click Build

# Via CLI
curl -X POST http://jenkins.example.com/job/Playwright%20Automation/buildWithParameters \
  -u user:token \
  -F TEST_SUITE=full \
  -F TIMEOUT_MINUTES=60
```

### Build Status

- **Blue**: All tests passed ✅
- **Yellow**: Tests running ⏳
- **Red**: Tests failed ❌

---

## 💻 Local Development

### Run Individual Suites

```bash
# Python smoke tests
python run-test-suite.py python-quick

# Python full tests
python run-test-suite.py python-full

# TypeScript smoke tests (Chrome)
npm test -- --project=chromium

# TypeScript full tests (all browsers)
npm test
```

### Run Specific Tests

```bash
# Single test file
npm test -- tests/ui/google-search.spec.ts

# By tag/pattern
npm test -- --grep "Google Search"

# Python test
pytest examples_python/01_login_example.py -v
```

### Debug Mode

```bash
# TypeScript debug
npm run test:debug

# With headed browser
npm test -- --headed

# With UI mode
npm run test:ui-mode
```

---

## 🚀 Test Execution

### Quick Start

```bash
# Setup once
npm install && npm run setup:python && npx playwright install

# Run smoke tests
npm run test:all  # Both TS + Python
```

### Command Reference

| Command | Purpose | Duration |
|---------|---------|----------|
| `npm test` | Run all TS tests (all browsers) | 30-45 min |
| `npm run test:chrome` | TS tests on Chrome only | 10-15 min |
| `npm run test:ui` | UI tests only | 20-30 min |
| `npm run test:api` | API tests only | 10-15 min |
| `npm run test:python` | Python tests | 10-20 min |
| `python run-test-suite.py python-quick` | Python smoke tests | 5 min |

### Parallel Execution

```bash
# Run multiple suites in parallel
npm test -- --workers=4 &
pytest examples_python -n auto &
wait
```

---

## 📊 Reporting

### Test Reports

#### Automated Reports
```
test-results/
├── html-report/              # HTML report
├── results.json             # JSON results
├── junit.xml                # JUnit XML
├── python-quick.json        # Python results
└── logs/                    # Detailed logs
```

#### View Reports

```bash
# HTML report
npm run test:report

# JSON results
cat test-results/results.json | jq .

# JUnit XML
cat test-results/junit.xml
```

### GitHub Actions Artifacts

- Accessible from Actions page
- Stored for 90 days
- Can download and analyze

### Jenkins Artifacts

- Published in Build page
- Trend graphs available
- Integration with monitoring tools

---

## 🔄 CI/CD Pipeline Examples

### Scenario 1: Every Commit (Smoke Tests)

```yaml
trigger: [push, pull_request]
suite: python-quick
duration: 5 min
```

### Scenario 2: Every Push (Full Tests)

```yaml
trigger: [push]
suite: [ts-chrome, python-full, api]
duration: 30 min
parallel: true
```

### Scenario 3: Nightly (Comprehensive)

```yaml
trigger: [schedule: 0 2 * * *]
suite: [ts-multi-browser, integration, python-full]
duration: 120 min
parallel: true
```

### Scenario 4: Release (Full Coverage)

```yaml
trigger: [release]
suite: [ts-multi-browser, integration, database, python-full]
duration: 180 min
parallel: false
notify: [slack, email]
```

---

## 🎯 Best Practices

### 1. **Organize Tests by Purpose**
```
Smoke (5 min)
  └─ Core functionality only

Full (30 min)
  ├─ Smoke tests
  ├─ UI tests
  ├─ API tests
  └─ Database tests

Nightly (120 min)
  ├─ Full suite
  ├─ All browsers
  ├─ All environments
  └─ Integration tests
```

### 2. **Fail Fast**
- Run smoke tests first
- Stop on critical failures
- Prioritize fast feedback

### 3. **Parallel Execution**
```
Quick tests: Parallel ✅
Full tests: Parallel ✅
Integration: Sequential ⏳
Release: Sequential ⏳
```

### 4. **Notifications**
- Success: Minimal notification
- Failure: Full context (logs, screenshots)
- Trending: Daily/weekly summary

### 5. **Retry Strategy**
```
Quick tests:  No retry
Full tests:   Retry 1x
E2E tests:    Retry 2x
```

---

## ⚙️ Advanced Configuration

### Custom Test Tags

```python
# Mark tests
@pytest.mark.smoke
def test_login(): pass

@pytest.mark.slow
def test_integration(): pass
```

### Run by Tag

```bash
pytest examples_python -m smoke
pytest examples_python -m "not slow"
npm test -- --grep "@smoke"
```

### Test Dependencies

```bash
# Only run if smoke tests pass
if npm test -- --project=chromium; then
  npm run test:api
  npm test -- tests/integration
fi
```

---

## 📈 Monitoring & Analytics

### Metrics to Track

- Total tests
- Pass/fail ratio
- Average duration
- Flaky tests (retry rate)
- Coverage trends

### Tools Integration

- **Slack**: Notifications
- **DataDog**: Performance monitoring
- **Grafana**: Dashboards
- **PagerDuty**: On-call alerts

---

## ❓ Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Tests timeout | Increase timeout, check performance |
| Flaky tests | Add waits, improve selectors, retry |
| Memory issues | Reduce workers, split by suite |
| Browser issues | Install browsers, check versions |

### Debug Commands

```bash
# Check environment
node --version; npm --version; python --version

# List available tests
npm test -- --list

# Run with verbose logging
npm test -- --reporter=verbose

# Check Playwright install
npx playwright --version
```

---

## 🎓 Example Workflows

### GitHub Actions Example

```yaml
name: Test
on: [push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install && npx playwright install
      - run: npm run test:all
      - uses: actions/upload-artifact@v3
        with:
          name: results
          path: test-results/
```

### Jenkins Example

```groovy
pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm install'
        sh 'npm run test:all'
      }
    }
    stage('Report') {
      steps {
        junit 'test-results/**/*.xml'
        publishHTML([
          reportDir: 'test-results/html-report',
          reportFiles: 'index.html'
        ])
      }
    }
  }
}
```

---

## 📞 Support

For issues or questions:
1. Check existing reports in `test-results/`
2. Review logs in `test-results/logs/`
3. Check screenshots in `test-results/`
4. Compare with [FAQ_TROUBLESHOOTING.md](FAQ_TROUBLESHOOTING.md)

---

**Last Updated**: January 20, 2026
**Framework Version**: 1.0.0
