"""
═══════════════════════════════════════════════════════════════════════
 AUTHENTICATION & SECURITY - KIỂM TRA XÁC THỰC & BẢO MẬT
═══════════════════════════════════════════════════════════════════════
Mục đích: Kiểm tra xác thực người dùng, authorization, bảo mật API
  - AUTHENTICATION: Đăng nhập/đăng ký, validate credential, mật khẩu yếu
  - TOKEN: JWT token validation, token hết hạn, token không hợp lệ
  - AUTHORIZATION: Admin vs User, quyền truy cập endpoint
  - SECURITY: Headers bảo mật, rate limiting, validate input
  - RATE LIMIT: Kiểm tra API có chặn request quá nhiều không
"""

import pytest
import time
from playwright.async_api import APIRequestContext


class TestAuthentication:
    """Authentication Tests - Xác thực người dùng"""
    
    async def test_login_with_valid_credentials(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Login with valid credentials
        Purpose: Đăng nhập thành công với thông tin đúng
        """
        # Chuẩn bị thông tin đăng nhập
        credentials = {
            "email": "user@example.com",
            "password": "validPassword123"
        }
        
        # Gọi API POST /auth/login
        url = f"{env_config['apiBaseURL']}/auth/login"
        response = await api_request.post(url, data=credentials)
        
        # Kiểm tra:
        # - Status phải 200 (OK)
        assert response.status == 200, f"Expected 200, got {response.status}"
        
        # - Response phải có 'token' (JWT token)
        body = await response.json()
        assert 'token' in body, "Response should contain 'token'"
        
        # - Response phải có thông tin 'user'
        assert 'user' in body, "Response should contain 'user'"
    
    async def test_login_with_invalid_email(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Login with invalid email
        Purpose: Đăng nhập thất bại vì email không tồn tại
        """
        credentials = {
            "email": "nonexistent@example.com",
            "password": "password123"
        }
        
        url = f"{env_config['apiBaseURL']}/auth/login"
        response = await api_request.post(url, data=credentials)
        
        # Kiểm tra: Status phải 401 (Unauthorized)
        assert response.status == 401, \
            f"Expected 401 for invalid email, got {response.status}"
    
    async def test_login_with_incorrect_password(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Login with incorrect password
        Purpose: Đăng nhập thất bại vì mật khẩu sai
        """
        credentials = {
            "email": "user@example.com",
            "password": "wrongPassword"
        }
        
        url = f"{env_config['apiBaseURL']}/auth/login"
        response = await api_request.post(url, data=credentials)
        
        # Kiểm tra: Status phải 401 (Unauthorized)
        assert response.status == 401, \
            f"Expected 401 for wrong password, got {response.status}"
    
    async def test_register_new_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Register new user
        Purpose: Đăng ký user mới
        """
        # Chuẩn bị thông tin user mới (dùng timestamp để tránh trùng email)
        timestamp = int(time.time() * 1000)
        new_user = {
            "name": "New User",
            "email": f"newuser{timestamp}@example.com",
            "password": "SecurePassword123!",
            "confirmPassword": "SecurePassword123!"
        }
        
        # Gọi API POST /auth/register
        url = f"{env_config['apiBaseURL']}/auth/register"
        response = await api_request.post(url, data=new_user)
        
        # Kiểm tra:
        # - Status phải 201 (Created - Tạo thành công)
        assert response.status == 201, f"Expected 201, got {response.status}"
        
        # - Response phải có 'userId'
        body = await response.json()
        assert 'userId' in body, "Response should contain 'userId'"
        
        # - Response phải có message
        assert 'message' in body, "Response should contain 'message'"
    
    async def test_register_with_weak_password(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Register with weak password
        Purpose: Đăng ký với mật khẩu quá yếu
        """
        timestamp = int(time.time() * 1000)
        weak_user = {
            "name": "Weak Pass User",
            "email": f"weakpass{timestamp}@example.com",
            "password": "123",  # Mật khẩu quá yếu
            "confirmPassword": "123"
        }
        
        url = f"{env_config['apiBaseURL']}/auth/register"
        response = await api_request.post(url, data=weak_user)
        
        # Kiểm tra: Phải trả về lỗi 400 (Bad Request)
        assert response.status == 400, \
            f"Expected 400 for weak password, got {response.status}"
    
    async def test_register_with_existing_email(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Register with existing email
        Purpose: Đăng ký với email đã tồn tại
        """
        existing_email = {
            "name": "Duplicate User",
            "email": "user@example.com",  # Email đã tồn tại
            "password": "ValidPassword123!",
            "confirmPassword": "ValidPassword123!"
        }
        
        url = f"{env_config['apiBaseURL']}/auth/register"
        response = await api_request.post(url, data=existing_email)
        
        # Kiểm tra: Phải trả về lỗi 409 (Conflict) hoặc 400
        assert response.status in [400, 409], \
            f"Expected 400 or 409 for existing email, got {response.status}"


class TestTokenSecurity:
    """Token Security Tests - Kiểm tra JWT token"""
    
    async def test_access_protected_endpoint_with_token(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Access protected endpoint with valid token
        Purpose: Kiểm tra access endpoint yêu cầu authentication
        """
        # Bước 1: Đăng nhập để lấy token
        login_url = f"{env_config['apiBaseURL']}/auth/login"
        login_response = await api_request.post(
            login_url,
            data={"email": "user@example.com", "password": "validPassword123"}
        )
        login_body = await login_response.json()
        token = login_body.get('token')
        
        # Bước 2: Sử dụng token để truy cập protected endpoint
        protected_url = f"{env_config['apiBaseURL']}/users/me"
        response = await api_request.get(
            protected_url,
            headers={"Authorization": f"Bearer {token}"}
        )
        
        # Kiểm tra: Phải truy cập thành công với status 200
        assert response.status == 200, \
            f"Expected 200 with valid token, got {response.status}"
    
    async def test_access_protected_endpoint_without_token(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Access protected endpoint without token
        Purpose: Kiểm tra không thể truy cập endpoint khi không có token
        """
        url = f"{env_config['apiBaseURL']}/users/me"
        response = await api_request.get(url)
        
        # Kiểm tra: Phải trả về 401 (Unauthorized)
        assert response.status == 401, \
            f"Expected 401 without token, got {response.status}"
    
    async def test_access_protected_endpoint_with_expired_token(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Access protected endpoint with expired token
        Purpose: Kiểm tra token hết hạn không thể truy cập
        """
        # Token đã hết hạn (expired token for testing)
        expired_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.token"
        
        url = f"{env_config['apiBaseURL']}/users/me"
        response = await api_request.get(
            url,
            headers={"Authorization": f"Bearer {expired_token}"}
        )
        
        # Kiểm tra: Phải trả về 401 (Unauthorized)
        assert response.status == 401, \
            f"Expected 401 with expired token, got {response.status}"


class TestAuthorization:
    """Authorization Tests - Kiểm tra phân quyền"""
    
    async def test_admin_can_delete_users(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Admin can delete users
        Purpose: Admin có quyền xóa user
        """
        # Bước 1: Đăng nhập với admin account
        login_url = f"{env_config['apiBaseURL']}/auth/login"
        login_response = await api_request.post(
            login_url,
            data={"email": "admin@example.com", "password": "adminPassword"}
        )
        login_body = await login_response.json()
        admin_token = login_body.get('token')
        
        # Bước 2: Admin thử xóa user
        delete_url = f"{env_config['apiBaseURL']}/users/123"
        response = await api_request.delete(
            delete_url,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        
        # Kiểm tra: Admin có thể xóa (status 200 hoặc 204)
        assert response.status in [200, 204], \
            f"Admin should be able to delete users, got {response.status}"
    
    async def test_regular_user_cannot_delete_others(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Regular user cannot delete other users
        Purpose: User thường không có quyền xóa user khác
        """
        # Bước 1: Đăng nhập với regular user account
        login_url = f"{env_config['apiBaseURL']}/auth/login"
        login_response = await api_request.post(
            login_url,
            data={"email": "user@example.com", "password": "userPassword"}
        )
        login_body = await login_response.json()
        user_token = login_body.get('token')
        
        # Bước 2: User thử xóa user khác
        delete_url = f"{env_config['apiBaseURL']}/users/999"
        response = await api_request.delete(
            delete_url,
            headers={"Authorization": f"Bearer {user_token}"}
        )
        
        # Kiểm tra: Phải bị cấm (status 403 Forbidden)
        assert response.status == 403, \
            f"Regular user should not delete others, got {response.status}"


class TestSecurityHeaders:
    """Security Headers Tests - Kiểm tra response headers bảo mật"""
    
    async def test_response_has_security_headers(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Response has security headers
        Purpose: API response phải có các security headers
        """
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.get(url)
        
        headers = response.headers
        
        # Kiểm tra các security headers
        assert 'x-content-type-options' in headers or \
               'x-frame-options' in headers or \
               'strict-transport-security' in headers, \
            "Response should have security headers"
    
    async def test_api_rate_limit_headers_in_response(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: API includes rate limit headers
        Purpose: API phải có rate limit headers (x-ratelimit-*)
        """
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.get(url)
        
        headers = response.headers
        
        # Kiểm tra rate limit headers
        # (Thường là x-ratelimit-limit, x-ratelimit-remaining)
        has_rate_limit = any(
            'ratelimit' in key.lower() for key in headers.keys()
        )
        
        assert has_rate_limit, \
            "Response should have rate limit headers"
