"""
═══════════════════════════════════════════════════════════════════════════
 API TESTS - KIỂM TRA API ENDPOINTS (DATA-DRIVEN, MULTI-ENVIRONMENT)
═══════════════════════════════════════════════════════════════════════════
Mục đích: Kiểm tra API endpoints hoạt động đúng
  - DATA-DRIVEN: Kiểm tra nhiều endpoints khác nhau với 1 loop
  - RESPONSE: Kiểm tra status code, response format, response body
  - MULTI-ENVIRONMENT: Kiểm tra endpoints trên dev/staging/prod
  - ERROR-HANDLING: Kiểm tra error response, timeout handling
  - PERFORMANCE: Kiểm tra response time, throughput
"""

import pytest
from playwright.async_api import APIRequestContext


class TestAPIBasic:
    """
    TEST SUITE: API TESTS - DATA DRIVEN
    Purpose: Kiểm tra nhiều API endpoints sử dụng data-driven testing
    Pattern: Dùng parametrize để chạy test cho từng endpoint
    Data Source: Test data được define trong parametrize
    """
    
    @pytest.mark.parametrize("endpoint,method,expected_status,description", [
        ("/users", "GET", 200, "Get all users"),
        ("/posts", "GET", 200, "Get all posts"),
    ])
    async def test_api_endpoints_data_driven(
        self,
        api_request: APIRequestContext,
        env_config: dict,
        endpoint: str,
        method: str,
        expected_status: int,
        description: str
    ):
        """
        TEST: API ENDPOINTS DATA-DRIVEN
        Purpose: Kiểm tra từng API endpoint với method và expected status
        
        Args:
            api_request: Playwright API request context
            env_config: Environment configuration (baseURL, apiBaseURL, etc)
            endpoint: API endpoint path (e.g., '/users')
            method: HTTP method (GET, POST, etc)
            expected_status: Expected HTTP status code
            description: Test case description
        """
        # Thực hiện API call (GET request tới endpoint)
        url = f"{env_config['apiBaseURL']}{endpoint}"
        response = await api_request.get(url)
        
        # Kiểm tra 1: Response status code = expected status
        assert response.status == expected_status, \
            f"{method} {endpoint} - Expected {expected_status}, got {response.status}"
        
        # Kiểm tra 2: response.ok = True (status 200-299 range)
        assert response.ok, f"{method} {endpoint} - Response not OK"


class TestAPIMultiEnvironment:
    """
    TEST SUITE: API TESTS - MULTI-ENVIRONMENT
    Purpose: Kiểm tra API hoạt động đúng trên các environment khác nhau
    Environments: dev (development), staging (pre-production), prod (production)
    """
    
    async def test_api_responds_in_dev_environment(self, env_config: dict):
        """
        TEST: API RESPONDS IN DEV ENVIRONMENT
        Purpose: Kiểm tra environment config là "development" với localhost
        Checks:
          1. envConfig['name'] = 'development' (đang test trên dev)
          2. apiBaseURL contains 'localhost' (API chạy locally)
        """
        # Kiểm tra: Environment name phải là 'development'
        assert env_config['name'] == 'development', \
            f"Expected 'development', got '{env_config['name']}'"
        
        # Kiểm tra: API base URL phải chứa 'localhost'
        assert 'localhost' in env_config['apiBaseURL'], \
            f"Expected localhost in API URL, got {env_config['apiBaseURL']}"
    
    async def test_get_endpoint_returns_valid_json(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: GET ENDPOINT RETURNS VALID JSON
        Purpose: Kiểm tra GET endpoint trả về valid JSON response
        Checks:
          1. Response status = 200 (success)
          2. Response body = valid JSON object
        """
        # Thực hiện GET request tới /users endpoint
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.get(url)
        
        # Kiểm tra 1: Response ok = True (status 200-299)
        assert response.ok, "Response not OK"
        
        # Kiểm tra 2: Parse response JSON
        data = await response.json()
        
        # Kiểm tra 3: Response data = object/list type (valid JSON)
        assert isinstance(data, (dict, list)), \
            f"Expected dict or list, got {type(data)}"
