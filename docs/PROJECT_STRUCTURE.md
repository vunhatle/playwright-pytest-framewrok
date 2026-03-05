# 📁 Project Structure - Organized

**Last Updated**: January 20, 2026  
**Status**: ✅ Clean & Organized

---

## 📂 Root Directory Structure

```
playwright-automation/
├── 📚 docs/                          # 📖 All documentation (organized by category)
├── 🐳 docker/                        # Docker configuration files
├── 🔄 ci-cd/                         # CI/CD & Kubernetes configuration
├── 📝 config/                        # Application configuration (db, env, i18n)
├── 🧪 tests/                         # All test files (api, database, integration, ui)
├── 📄 pages/                         # Page Object Models for UI testing
├── ⚙️ utils/                         # Shared utilities & helpers
├── 🔧 fixtures/                      # Playwright test fixtures
├── 📦 scripts/                       # General scripts
├── 🐍 python_utils/                  # Python utility functions
├── 📋 constants/                     # Test constants & data
├── 📊 examples_python/               # Python test examples
├── 📈 test-results/                  # Test execution results
├── 🎨 html-report/                   # HTML test reports
├── 📋 test-data/                     # Test data files (CSV, etc)
├── 🔐 .github/                       # GitHub Actions workflows
├── 📄 package.json                   # Node.js dependencies
├── 📄 playwright.config.ts           # Playwright configuration
├── 📄 tsconfig.json                  # TypeScript configuration
└── 📄 README.md                      # Main project documentation
```

---

## 📚 Documentation (docs/)

Organized by purpose for easy navigation:

### docs/ci-cd/
- `CI_CD_TEST_SUITES_GUIDE.md` - CI/CD test suites overview

### docs/guides/
- `SETUP_GUIDE.md` - Initial setup instructions
- `HYBRID_FRAMEWORK_GUIDE.md` - Framework architecture guide
- `HUONG_DAN_TOAN_BOA.md` - Complete Vietnamese guide

### docs/reference/
- `DOCUMENTATION_INDEX_COMPLETE.md` - Master documentation index
- `FAQ_TROUBLESHOOTING.md` - Frequently asked questions & troubleshooting
- `QUICK_REFERENCE_SUITES.md` - Quick reference for test suites

---

## 🐳 Docker (docker/)

```
docker/
├── Dockerfile              # Main Docker image definition
└── docker-compose.yml      # Multi-container setup
```

**Usage**:
```bash
# Build image
docker build -t playwright-automation .

# Run tests in container
docker-compose up

# Run tests with specific settings
docker-compose run --rm playwright npm test
```

---

## 🔄 CI/CD (ci-cd/)

Complete CI/CD pipeline configuration:

```
ci-cd/
├── Jenkinsfile                 # Jenkins CI pipeline
├── Jenkinsfile-multi-stage     # Multi-stage Jenkins pipeline
├── argocd/                      # ArgoCD configuration
│   ├── application.yaml        # ArgoCD application manifest
│   └── secrets-and-config.yaml # Secrets and config management
├── k8s/                         # Kubernetes deployment
│   ├── deployment.yaml         # K8s deployment manifest
│   └── namespace-and-rbac.yaml # Namespace and RBAC
└── scripts/
    └── setup-cicd.sh           # CI/CD setup automation script
```

**CI/CD Pipeline**:
- Jenkins: Multi-stage pipeline for build, test, deploy
- ArgoCD: GitOps continuous deployment
- Kubernetes: Container orchestration

---

## 🧪 Tests (tests/)

```
tests/
├── api/
│   ├── api.spec.ts                          # API basic tests
│   ├── authentication-and-security.spec.ts  # Auth & security tests
│   ├── crud-operations.spec.ts              # CRUD operation tests
│   └── performance-and-data-validation.spec.ts # Performance tests
├── database/
│   ├── advanced-queries.spec.ts             # Complex SQL queries
│   └── database-crud.spec.ts                # Database CRUD operations
├── integration/
│   └── end-to-end.spec.ts                  # Full E2E tests
└── ui/
    ├── example.spec.ts                      # Basic UI example
    ├── form-and-input-tests.spec.ts         # Form interaction tests
    ├── google-search.spec.ts                # Search functionality tests
    ├── modals-and-interactive-elements.spec.ts # Modal & dialog tests
    └── table-and-data-grid.spec.ts          # Table manipulation tests
```

---

## ⚙️ Configuration (config/)

```
config/
├── database.ts      # Database connection configuration
├── environments.ts  # Environment-specific settings
├── i18n.ts         # Internationalization (Vietnamese/English)
└── prometheus.yml  # Prometheus monitoring config
```

---

## 🧪 Fixtures (fixtures/)

```
fixtures/
└── test-fixtures.ts  # Playwright test fixtures
                      # - envConfig fixture
                      # - dbPool fixture
                      # - i18n fixture
                      # - beforeEach/afterEach hooks
```

---

## 📄 Pages (pages/)

Page Object Models for UI testing:

```
pages/
└── base-page.ts    # Base class with common methods
                    # - Navigation (goto, waitForUrl)
                    # - Interaction (click, fill, type)
                    # - Retrieval (getText, getValue, getAttribute)
                    # - Verification (isVisible, isEnabled, isChecked)
                    # - Wait (waitForElement, waitForElementHidden)
```

---

## ⚙️ Utils (utils/)

Shared utility functions:

```
utils/
├── api-client.ts                # HTTP client for API tests
├── bdd-steps.ts                 # BDD step definitions
├── csv-reader.ts                # CSV file reader
├── custom-assertions.ts         # Custom Playwright assertions
├── data-generators.ts           # Test data generation
├── helpers.ts                   # General helper functions
├── html-report-generator.ts     # HTML report generation
├── logger.ts                    # Logging utility
├── performance-monitor.ts       # Performance tracking
├── remove-consecutive-duplicates.ts # Algorithm implementation
├── smart-retry.ts               # Retry logic with exponential backoff
├── test-setup-utils.ts          # 14+ test setup utilities
├── test-tags.ts                 # Test tagging/filtering
└── visual-regression.ts         # Visual regression testing
```

---

## 📋 Main Documentation Files (Root)

```
📄 README.md                    # Main project documentation
📄 COMPLETE_REPORT.md          # Comprehensive framework report
📄 FIXES_APPLIED.md            # Detailed list of all fixes
📄 IMPROVEMENT_ROADMAP.md      # Feature roadmap
📄 SUMMARY_FIXES.md            # Summary of framework improvements
📄 TESTING_BEST_PRACTICES.md   # Testing guidelines & patterns
📄 TEST_EXECUTION_COMPLETE.md  # Test execution status
📄 TYPESCRIPT_FIXES_COMPLETE.md # TypeScript fix documentation
📄 PYTHON_UTILS_README.md      # Python utilities documentation
```

---

## 🗑️ Deleted Files (Cleanup)

Removed duplicate/obsolete documentation:
- ❌ CLEANUP_ANALYSIS.md (duplicate)
- ❌ CLEANUP_COMPLETE.md (duplicate)
- ❌ QUICK_FIX_SUMMARY.md (merged into main docs)

**Space Saved**: ~12 KB

---

## 📊 Project Statistics

| Category | Count | Location |
|----------|-------|----------|
| Test Files | 11 | tests/ |
| Test Suites | 50+ | across all test files |
| Configuration Files | 4 | config/ |
| Utility Functions | 40+ | utils/ |
| Documentation Files | 12 | root + docs/ |
| Docker/K8s Files | 6 | docker/, ci-cd/ |
| CI/CD Files | 2 | ci-cd/ |

---

## 🚀 Quick Navigation

### For Test Execution
```
tests/
├── api/
├── database/
├── integration/
└── ui/
```

### For Configuration
```
config/
├── environments.ts       # Select environment
├── database.ts          # Database settings
└── i18n.ts             # Language settings
```

### For CI/CD Pipeline
```
ci-cd/
├── Jenkinsfile          # Jenkins configuration
├── argocd/              # ArgoCD setup
└── k8s/                 # Kubernetes manifests
```

### For Deployment
```
docker/
├── Dockerfile
└── docker-compose.yml
```

---

## 📖 Documentation Hierarchy

```
Root Documentation
    ├── README.md (Entry point)
    ├── TESTING_BEST_PRACTICES.md (How to test)
    ├── docs/guides/ (Setup & guides)
    ├── docs/ci-cd/ (CI/CD documentation)
    └── docs/reference/ (Reference materials)

Reference Docs
    ├── IMPROVEMENT_ROADMAP.md (Feature roadmap)
    ├── COMPLETE_REPORT.md (Full report)
    ├── FIXES_APPLIED.md (Change list)
    └── docs/reference/ (Quick reference)
```

---

## ✅ Organization Benefits

✅ **Cleaner Root Directory** - Only essential files at root  
✅ **Better Navigation** - Organized by category  
✅ **Easier Maintenance** - CI/CD files separated  
✅ **Clear Documentation** - Docs organized by purpose  
✅ **Reduced Clutter** - Duplicate files removed  
✅ **Docker Ready** - Containerization files accessible  
✅ **K8s Ready** - Kubernetes manifests organized  

---

**Status**: ✅ Project structure is clean, organized, and production-ready!
