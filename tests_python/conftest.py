"""
Pytest Configuration and Fixtures
==================================
Shared fixtures cho tất cả Python tests:
- Playwright page fixtures
- API request context
- Database connections
- Environment configurations
"""

import pytest
import asyncio
import mysql.connector
from typing import Dict, Any, Generator
from playwright.async_api import async_playwright, Browser, BrowserContext, Page, APIRequestContext


# ═══════════════════════════════════════════════════════════
#  ENVIRONMENT CONFIGURATION
# ═══════════════════════════════════════════════════════════

@pytest.fixture(scope="session")
def env_config() -> Dict[str, Any]:
    """
    Fixture: Environment configuration
    Returns: Dictionary với config cho environment hiện tại
    
    Config includes:
      - name: Environment name (development, staging, production)
      - baseURL: Base URL cho web app
      - apiBaseURL: Base URL cho API endpoints
      - database: Database connection config
    """
    # Default to development environment
    # TODO: Load from environment variable or config file
    return {
        'name': 'development',
        'baseURL': 'http://localhost:3000',
        'apiBaseURL': 'http://localhost:3000/api',
        'database': {
            'host': 'localhost',
            'port': 3306,
            'user': 'test_user',
            'password': 'test_password',
            'database': 'test_db'
        }
    }


# ═══════════════════════════════════════════════════════════
#  PLAYWRIGHT BROWSER FIXTURES
# ═══════════════════════════════════════════════════════════

@pytest.fixture(scope="session")
async def browser():
    """
    Fixture: Playwright Browser (session-scoped)
    Tạo browser instance dùng chung cho tất cả tests
    """
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,  # Set False để see browser
            args=['--start-maximized']
        )
        yield browser
        await browser.close()


@pytest.fixture
async def context(browser: Browser):
    """
    Fixture: Browser Context (function-scoped)
    Tạo isolated context cho mỗi test
    """
    context = await browser.new_context(
        viewport={'width': 1920, 'height': 1080},
        ignore_https_errors=True
    )
    yield context
    await context.close()


@pytest.fixture
async def page(context: BrowserContext):
    """
    Fixture: Page (function-scoped)
    Tạo new page cho mỗi test
    """
    page = await context.new_page()
    yield page
    await page.close()


# ═══════════════════════════════════════════════════════════
#  API REQUEST CONTEXT FIXTURE
# ═══════════════════════════════════════════════════════════

@pytest.fixture
async def api_request(env_config: Dict[str, Any]):
    """
    Fixture: API Request Context
    Dùng để gọi API endpoints trong tests
    
    Usage:
        response = await api_request.get(url)
        response = await api_request.post(url, data={...})
    """
    async with async_playwright() as p:
        request_context = await p.request.new_context(
            base_url=env_config['apiBaseURL'],
            extra_http_headers={
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        )
        yield request_context
        await request_context.dispose()


# ═══════════════════════════════════════════════════════════
#  DATABASE CONNECTION FIXTURE
# ═══════════════════════════════════════════════════════════

@pytest.fixture
def db_connection(env_config: Dict[str, Any]):
    """
    Fixture: Database Connection
    Tạo MySQL connection cho database tests
    
    Usage:
        cursor = db_connection.cursor()
        cursor.execute("SELECT * FROM users")
        results = cursor.fetchall()
    """
    # Connect to database
    connection = mysql.connector.connect(
        host=env_config['database']['host'],
        port=env_config['database']['port'],
        user=env_config['database']['user'],
        password=env_config['database']['password'],
        database=env_config['database']['database']
    )
    
    yield connection
    
    # Cleanup: Close connection
    connection.close()


# ═══════════════════════════════════════════════════════════
#  TEST LIFECYCLE HOOKS
# ═══════════════════════════════════════════════════════════

def pytest_configure(config):
    """
    Pytest hook: Configure pytest
    Runs once at the beginning of test session
    """
    print("\n🚀 Starting Python test suite...")


def pytest_collection_finish(session):
    """
    Pytest hook: After test collection
    Shows total number of tests collected
    """
    print(f"📊 Collected {len(session.items)} tests")


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """
    Pytest hook: After each test execution
    Can be used for custom reporting or screenshot on failure
    """
    outcome = yield
    rep = outcome.get_result()
    
    if rep.when == "call" and rep.failed:
        # Test failed - could take screenshot here
        print(f"\n❌ Test failed: {item.nodeid}")


def pytest_sessionfinish(session, exitstatus):
    """
    Pytest hook: After all tests complete
    Shows final summary
    """
    print("\n✅ Test session complete")


# ═══════════════════════════════════════════════════════════
#  HELPER FIXTURES
# ═══════════════════════════════════════════════════════════

@pytest.fixture
def test_user() -> Dict[str, str]:
    """
    Fixture: Test user data
    Returns: Dictionary với test user credentials
    """
    return {
        'name': 'Test User',
        'email': 'test@example.com',
        'password': 'TestPassword123!'
    }


@pytest.fixture
def admin_user() -> Dict[str, str]:
    """
    Fixture: Admin user data
    Returns: Dictionary với admin user credentials
    """
    return {
        'name': 'Admin User',
        'email': 'admin@example.com',
        'password': 'AdminPassword123!'
    }
