#!/usr/bin/env python3
"""
Test Suite Configuration & Examples
For organizing tests into suites for CI/CD integration
"""

# ============================================================================
# PYTHON TEST SUITES
# ============================================================================

# Quick test suite - runs fast tests only (smoke tests)
PYTHON_QUICK_SUITE = {
    'name': 'python-quick',
    'description': 'Fast Python tests (5 min)',
    'tests': [
        'examples_python/05_logger_helpers_example.py',
    ],
    'timeout': 300,
    'tags': ['smoke', 'quick']
}

# Full test suite - all Python tests
PYTHON_FULL_SUITE = {
    'name': 'python-full',
    'description': 'All Python tests (20 min)',
    'tests': [
        'examples_python/01_login_example.py',
        'examples_python/02_search_example.py',
        'examples_python/03_form_example.py',
        'examples_python/04_data_driven_example.py',
        'examples_python/05_logger_helpers_example.py',
    ],
    'timeout': 1200,
    'tags': ['full', 'smoke', 'e2e']
}

# ============================================================================
# TYPESCRIPT TEST SUITES
# ============================================================================

# Quick test suite - smoke tests only
TS_QUICK_SUITE = {
    'name': 'ts-quick',
    'description': 'Fast TypeScript UI tests (10 min)',
    'command': 'npm test -- --grep "Google Search"',
    'timeout': 600,
    'tags': ['smoke', 'ui', 'quick'],
    'retry': 1
}

# UI test suite
TS_UI_SUITE = {
    'name': 'ts-ui',
    'description': 'All UI tests (30 min)',
    'command': 'npm run test:ui',
    'timeout': 1800,
    'tags': ['ui', 'smoke', 'e2e'],
    'retry': 2,
    'browsers': ['chromium', 'firefox', 'webkit']
}

# API test suite
TS_API_SUITE = {
    'name': 'ts-api',
    'description': 'All API tests (15 min)',
    'command': 'npm run test:api',
    'timeout': 900,
    'tags': ['api', 'backend'],
    'retry': 1
}

# Database test suite
TS_DB_SUITE = {
    'name': 'ts-database',
    'description': 'All Database tests (20 min)',
    'command': 'npm test -- tests/database',
    'timeout': 1200,
    'tags': ['database', 'integration'],
    'retry': 1
}

# Integration test suite
TS_INTEGRATION_SUITE = {
    'name': 'ts-integration',
    'description': 'End-to-end integration tests (45 min)',
    'command': 'npm test -- tests/integration',
    'timeout': 2700,
    'tags': ['e2e', 'integration'],
    'retry': 2
}

# Chrome only (fast)
TS_CHROME_SUITE = {
    'name': 'ts-chrome',
    'description': 'All tests on Chrome only (25 min)',
    'command': 'npm test -- --project=chromium',
    'timeout': 1500,
    'tags': ['smoke', 'chrome'],
    'retry': 1
}

# Full browser coverage
TS_MULTI_BROWSER_SUITE = {
    'name': 'ts-multi-browser',
    'description': 'All tests on Chrome, Firefox, Safari (60 min)',
    'command': 'npm test',
    'timeout': 3600,
    'tags': ['full', 'multi-browser'],
    'retry': 2,
    'browsers': ['chromium', 'firefox', 'webkit']
}

# ============================================================================
# COMBINED CI PIPELINES
# ============================================================================

# Development pipeline - run before commit
DEV_PIPELINE = {
    'name': 'dev-pipeline',
    'stage': 'development',
    'description': 'Quick checks before commit (15 min)',
    'parallel': False,
    'suites': [
        TS_QUICK_SUITE,
        PYTHON_QUICK_SUITE
    ]
}

# CI pipeline - run on every push
CI_PIPELINE = {
    'name': 'ci-pipeline',
    'stage': 'ci',
    'description': 'Full CI tests (60 min)',
    'parallel': True,
    'suites': [
        TS_CHROME_SUITE,
        TS_API_SUITE,
        TS_DB_SUITE,
        PYTHON_FULL_SUITE
    ]
}

# Nightly pipeline - comprehensive tests
NIGHTLY_PIPELINE = {
    'name': 'nightly-pipeline',
    'stage': 'nightly',
    'description': 'Full comprehensive tests (120 min)',
    'parallel': True,
    'suites': [
        TS_MULTI_BROWSER_SUITE,
        TS_INTEGRATION_SUITE,
        PYTHON_FULL_SUITE
    ]
}

# Pre-release pipeline
RELEASE_PIPELINE = {
    'name': 'release-pipeline',
    'stage': 'release',
    'description': 'Full test coverage for release (150 min)',
    'parallel': False,
    'suites': [
        TS_MULTI_BROWSER_SUITE,
        TS_INTEGRATION_SUITE,
        PYTHON_FULL_SUITE
    ],
    'notification': 'email'
}

# ============================================================================
# TEST TAGS (for filtering)
# ============================================================================

TEST_TAGS = {
    'smoke': 'Quick smoke tests - core functionality',
    'quick': 'Fast tests (< 10 min)',
    'ui': 'User interface tests',
    'api': 'API/backend tests',
    'database': 'Database tests',
    'e2e': 'End-to-end tests',
    'integration': 'Integration tests',
    'full': 'Full test suite',
    'multi-browser': 'Multi-browser coverage',
    'chrome': 'Chrome browser only',
}

# ============================================================================
# TEST GROUPS by purpose
# ============================================================================

TEST_GROUPS = {
    'sanity': {
        'name': 'Sanity Check',
        'description': 'Basic functionality check (5 min)',
        'tests': [
            'examples_python/05_logger_helpers_example.py'
        ]
    },
    
    'regression': {
        'name': 'Regression Tests',
        'description': 'Ensure no regressions (45 min)',
        'tests': [
            'examples_python/01_login_example.py',
            'examples_python/03_form_example.py',
        ]
    },
    
    'smoke': {
        'name': 'Smoke Tests',
        'description': 'Critical path tests (15 min)',
        'command': 'npm run test:chrome'
    },
    
    'performance': {
        'name': 'Performance Tests',
        'description': 'Performance & load tests (30 min)',
        'command': 'npm test -- --grep "performance"'
    },
    
    'security': {
        'name': 'Security Tests',
        'description': 'Security & auth tests (20 min)',
        'command': 'npm run test:api'
    }
}

if __name__ == '__main__':
    print('Test Suite Configuration loaded')
    print(f'Available suites: {len(PYTHON_FULL_SUITE["tests"])} Python tests')
