# 🚀 Quick Reference - Test Suites for CI/CD

## 📌 Quick Commands

### Run Tests Locally

```bash
# Setup (one-time)
npm install && npm run setup:python && npx playwright install

# Smoke Tests (5 min)
python run-test-suite.py python-quick

# Full Tests (45 min)
npm run test:all

# Specific Suite
python run-test-suite.py python-full       # Python full
npm test -- --project=chromium             # TypeScript Chrome
npm run test:api                           # API tests
npm run test:ui                            # UI tests
```

---

## 📊 Test Suites Overview

| Suite | Duration | Trigger | Command |
|-------|----------|---------|---------|
| **Smoke** | 5 min | Every commit | `python run-test-suite.py python-quick` |
| **Python** | 20 min | Every push | `python run-test-suite.py python-full` |
| **Chrome UI** | 15 min | Every push | `npm test -- --project=chromium` |
| **Multi-Browser** | 30 min | Daily | `npm test` |
| **API** | 15 min | Every push | `npm run test:api` |
| **Database** | 20 min | Every push | `npm test -- tests/database` |
| **Integration** | 60 min | Release | `npm test -- tests/integration` |

---

## 🏗️ CI/CD Platforms

### GitHub Actions
- **File**: `.github/workflows/playwright-ci.yml`
- **Triggers**: Push, PR, Schedule
- **Features**: Parallel jobs, matrix testing

### Jenkins
- **File**: `Jenkinsfile-multi-stage`
- **Triggers**: SCM polling, webhooks, manual
- **Features**: Parameterized builds, shared libraries

---

## 🎯 Pipeline Stages

```
Push Code
    ↓
Smoke Tests (5 min) ──→ Quick feedback
    ↓ PASS
Full Tests (30 min) ──→ Chrome, API, Python
    ↓ PASS
Integration Tests (60 min) ──→ Only on main/release
    ↓ PASS
Deploy ──→ Production
```

---

## 📁 Files & Directories

| File | Purpose |
|------|---------|
| `test-suites-config.py` | Suite definitions |
| `run-test-suite.py` | Test runner script |
| `.github/workflows/playwright-ci.yml` | GitHub Actions config |
| `Jenkinsfile-multi-stage` | Jenkins pipeline |
| `CI_CD_TEST_SUITES_GUIDE.md` | Full documentation |

---

## 🔍 Test Results

```
test-results/
├── html-report/          # HTML report
├── results.json         # JSON results
├── junit.xml            # JUnit format
├── python-quick.json    # Python results
└── logs/                # Test logs
```

**View HTML Report**:
```bash
npm run test:report
```

---

## 💡 Tips

1. **Smoke first**: Always run smoke tests before full suite
2. **Parallel execution**: Run independent suites in parallel
3. **Fail fast**: Stop on critical failures
4. **Retry flaky**: Retry unstable tests 1-2 times
5. **Notify**: Send results to Slack/email

---

## 🆘 Troubleshooting

```bash
# Check environment
node -v; npm -v; python -v; npx playwright -v

# Run with verbose output
npm test -- --reporter=verbose

# Debug mode
npm run test:debug

# List tests (don't run)
npm test -- --list
```

---

## 📝 Configuration Examples

### GitHub Actions - Slack Notification
```yaml
- name: Notify Slack
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK }}
```

### Jenkins - Email Notification
```groovy
post {
  always {
    emailext(
      to: 'team@example.com',
      subject: 'Tests ${BUILD_RESULT}',
      body: 'See ${BUILD_URL}console'
    )
  }
}
```

---

## 🎓 Example Workflows

### Workflow 1: On Every Commit
```
Smoke tests → Pass? → Done
             Fail? → Alert
```

### Workflow 2: On Every Push
```
Smoke → Pass? → Full Tests → Pass? → Integration
        Fail? → Stop
               Fail? → Stop
```

### Workflow 3: Nightly Build
```
All Tests (All Browsers) → Multi-env → Report → Archive
```

### Workflow 4: Release
```
Smoke → Full → Integration → Manual Approval → Deploy
```

---

## 📱 Status Checks

| Status | Meaning |
|--------|---------|
| ✅ Green | All tests passed |
| 🟡 Yellow | Tests running |
| ❌ Red | Tests failed |
| ⏭️ Skipped | Tests skipped (conditions not met) |

---

## 🔗 Related Documentation

- [CI_CD_TEST_SUITES_GUIDE.md](CI_CD_TEST_SUITES_GUIDE.md) - Full guide
- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Setup instructions
- [FAQ_TROUBLESHOOTING.md](FAQ_TROUBLESHOOTING.md) - Q&A

---

## 📞 Quick Contacts

- **Slack**: #automation
- **Email**: qa-team@example.com
- **Docs**: `/docs/testing`

---

**Last Updated**: January 20, 2026
**Framework**: Playwright Automation v1.0.0
