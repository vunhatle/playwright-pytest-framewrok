"""
═══════════════════════════════════════════════════════════════════════════
 INTEGRATION TESTS - E2E: UI + API + DATABASE
═══════════════════════════════════════════════════════════════════════════
Mục đích: Kiểm tra workflows đầy đủ (End-to-End) spanning 3 layers
  - UI LAYER: Interact với web form, submit data
  - API LAYER: API xử lý request, return response
  - DB LAYER: Dữ liệu lưu lại trong database
  - VALIDATION: Kiểm tra data consistency qua 3 layers
  - SCENARIOS: User registration, login, profile update
"""

import pytest
import time
from playwright.async_api import Page, APIRequestContext


class TestUserRegistrationFlow:
    """User Registration Flow - Đăng ký qua 3 layers"""
    
    async def test_complete_user_registration_ui_api_database(
        self,
        page: Page,
        api_request: APIRequestContext,
        db_connection,
        env_config: dict
    ):
        """
        TEST: Complete user registration: UI -> API -> Database
        Purpose: Test đầy đủ flow đăng ký từ UI -> API -> Database
        
        Flow:
          1. UI: Submit registration form
          2. UI: Verify success message
          3. API: Verify user created via API
          4. Database: Verify user saved in database
        """
        # Tạo dữ liệu user mới (unique email bằng timestamp)
        timestamp = int(time.time() * 1000)
        new_user = {
            'name': 'Integration Test User',
            'email': f'integration-test-{timestamp}@example.com',
            'password': 'SecurePass123!'
        }
        
        # ═══ LAYER 1: UI - Submit registration form ═══
        # Navigate tới trang signup
        await page.goto(f"{env_config['baseURL']}/signup")
        
        # Điền form đăng ký (name, email, password)
        await page.fill('input[name="name"]', new_user['name'])
        await page.fill('input[name="email"]', new_user['email'])
        await page.fill('input[name="password"]', new_user['password'])
        
        # Click submit button
        await page.click('button[type="submit"]')
        
        # ═══ LAYER 1: UI - Kiểm tra success message ═══
        # Wait for success message
        success_message = await page.text_content('[data-test="success-message"]')
        
        # Success message phải contain "successfully registered"
        assert 'successfully registered' in success_message.lower(), \
            f"Expected success message, got: {success_message}"
        
        # ═══ LAYER 2: API - Verify user via API ═══
        # Đăng nhập để lấy token
        login_url = f"{env_config['apiBaseURL']}/auth/login"
        login_response = await api_request.post(
            login_url,
            data={
                'email': new_user['email'],
                'password': new_user['password']
            }
        )
        
        # Kiểm tra: Login thành công
        assert login_response.status == 200, \
            f"Login failed with status {login_response.status}"
        
        login_body = await login_response.json()
        assert 'token' in login_body, "Response should contain token"
        
        # Get user profile via API
        token = login_body['token']
        profile_url = f"{env_config['apiBaseURL']}/users/me"
        profile_response = await api_request.get(
            profile_url,
            headers={'Authorization': f'Bearer {token}'}
        )
        
        # Kiểm tra: API trả về đúng user data
        assert profile_response.status == 200
        profile_data = await profile_response.json()
        assert profile_data['email'] == new_user['email'], "Email should match"
        assert profile_data['name'] == new_user['name'], "Name should match"
        
        # ═══ LAYER 3: DATABASE - Verify user in database ═══
        cursor = db_connection.cursor()
        
        # Query user từ database
        query = "SELECT * FROM users WHERE email = %s"
        cursor.execute(query, (new_user['email'],))
        db_user = cursor.fetchone()
        
        # Kiểm tra: User tồn tại trong database
        assert db_user is not None, "User should exist in database"
        
        # Giả sử column order: id, name, email, age, status
        # Verify dữ liệu trong DB khớp với input
        # (Index có thể thay đổi tùy theo schema)
        assert new_user['email'] in str(db_user), \
            "Database should contain user email"
        
        cursor.close()
    
    async def test_registration_with_duplicate_email_fails(
        self,
        page: Page,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Registration with duplicate email fails
        Purpose: Không thể đăng ký với email đã tồn tại
        
        Flow:
          1. Đăng ký user lần 1 (thành công)
          2. Đăng ký lại với cùng email (thất bại)
        """
        timestamp = int(time.time() * 1000)
        duplicate_email = f'duplicate-{timestamp}@example.com'
        
        # ═══ STEP 1: Đăng ký lần 1 ═══
        await page.goto(f"{env_config['baseURL']}/signup")
        await page.fill('input[name="name"]', 'First User')
        await page.fill('input[name="email"]', duplicate_email)
        await page.fill('input[name="password"]', 'Password123!')
        await page.click('button[type="submit"]')
        
        # Wait for success
        await page.wait_for_selector('[data-test="success-message"]')
        
        # ═══ STEP 2: Đăng ký lần 2 với cùng email ═══
        await page.goto(f"{env_config['baseURL']}/signup")
        await page.fill('input[name="name"]', 'Second User')
        await page.fill('input[name="email"]', duplicate_email)  # Same email
        await page.fill('input[name="password"]', 'Password456!')
        await page.click('button[type="submit"]')
        
        # Kiểm tra: Phải có error message
        error_message = await page.text_content('[data-test="error-message"]')
        assert 'already exists' in error_message.lower() or \
               'duplicate' in error_message.lower(), \
            f"Expected error for duplicate email, got: {error_message}"


class TestUserLoginFlow:
    """User Login Flow - Đăng nhập qua UI và verify"""
    
    async def test_login_and_access_protected_page(
        self,
        page: Page,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: Login and access protected page
        Purpose: Đăng nhập thành công và truy cập trang protected
        
        Flow:
          1. UI: Login with valid credentials
          2. UI: Navigate to protected page (e.g., dashboard)
          3. UI: Verify page loaded and shows user info
        """
        # ═══ STEP 1: Login via UI ═══
        await page.goto(f"{env_config['baseURL']}/login")
        
        await page.fill('input[name="email"]', 'user@example.com')
        await page.fill('input[name="password"]', 'validPassword123')
        await page.click('button[type="submit"]')
        
        # Wait for redirect to dashboard/home
        await page.wait_for_url(f"{env_config['baseURL']}/dashboard")
        
        # ═══ STEP 2: Verify protected page loaded ═══
        # Check URL contains 'dashboard'
        current_url = page.url
        assert 'dashboard' in current_url, \
            f"Should redirect to dashboard, got {current_url}"
        
        # ═══ STEP 3: Verify user info displayed ═══
        # Check if user menu/profile exists
        user_menu = await page.query_selector('[data-test="user-menu"]')
        assert user_menu is not None, "User menu should be visible"
    
    async def test_login_with_wrong_credentials_shows_error(
        self,
        page: Page,
        env_config: dict
    ):
        """
        TEST: Login with wrong credentials shows error
        Purpose: Đăng nhập thất bại hiển thị error message
        """
        await page.goto(f"{env_config['baseURL']}/login")
        
        # Login với wrong password
        await page.fill('input[name="email"]', 'user@example.com')
        await page.fill('input[name="password"]', 'wrongPassword')
        await page.click('button[type="submit"]')
        
        # Kiểm tra: Error message hiển thị
        error_message = await page.text_content('[data-test="error-message"]')
        assert 'invalid' in error_message.lower() or \
               'incorrect' in error_message.lower(), \
            f"Expected error message, got: {error_message}"


class TestUserProfileUpdate:
    """User Profile Update - Cập nhật profile qua UI"""
    
    async def test_update_profile_ui_to_database(
        self,
        page: Page,
        api_request: APIRequestContext,
        db_connection,
        env_config: dict
    ):
        """
        TEST: Update profile: UI -> API -> Database
        Purpose: Cập nhật profile và verify qua API và Database
        
        Flow:
          1. Login
          2. Navigate to profile page
          3. Update profile fields
          4. Verify via API
          5. Verify in database
        """
        # ═══ STEP 1: Login ═══
        await page.goto(f"{env_config['baseURL']}/login")
        await page.fill('input[name="email"]', 'user@example.com')
        await page.fill('input[name="password"]', 'validPassword123')
        await page.click('button[type="submit"]')
        await page.wait_for_url(f"{env_config['baseURL']}/dashboard")
        
        # ═══ STEP 2: Navigate to profile page ═══
        await page.click('[data-test="user-menu"]')
        await page.click('[data-test="profile-link"]')
        await page.wait_for_url(f"{env_config['baseURL']}/profile")
        
        # ═══ STEP 3: Update profile ═══
        new_name = f'Updated Name {int(time.time())}'
        await page.fill('input[name="name"]', new_name)
        await page.click('button[data-test="save-profile"]')
        
        # Wait for success message
        success_msg = await page.text_content('[data-test="success-message"]')
        assert 'updated' in success_msg.lower(), "Should show update success"
        
        # ═══ STEP 4: Verify via API ═══
        # First, login via API to get token
        login_url = f"{env_config['apiBaseURL']}/auth/login"
        login_response = await api_request.post(
            login_url,
            data={'email': 'user@example.com', 'password': 'validPassword123'}
        )
        login_body = await login_response.json()
        token = login_body['token']
        
        # Get profile via API
        profile_url = f"{env_config['apiBaseURL']}/users/me"
        profile_response = await api_request.get(
            profile_url,
            headers={'Authorization': f'Bearer {token}'}
        )
        profile_data = await profile_response.json()
        
        # Verify name updated
        assert profile_data['name'] == new_name, \
            f"API should return updated name, got {profile_data['name']}"
        
        # ═══ STEP 5: Verify in database ═══
        cursor = db_connection.cursor()
        query = "SELECT name FROM users WHERE email = %s"
        cursor.execute(query, ('user@example.com',))
        db_result = cursor.fetchone()
        
        assert db_result is not None
        assert db_result[0] == new_name, \
            f"Database should have updated name, got {db_result[0]}"
        
        cursor.close()


class TestDataConsistency:
    """Data Consistency Tests - Kiểm tra tính nhất quán dữ liệu"""
    
    async def test_api_and_database_return_same_data(
        self,
        api_request: APIRequestContext,
        db_connection,
        env_config: dict
    ):
        """
        TEST: API and Database return same data
        Purpose: Dữ liệu từ API và Database phải khớp nhau
        """
        # ═══ STEP 1: Get data from API ═══
        url = f"{env_config['apiBaseURL']}/users/1"
        api_response = await api_request.get(url)
        api_data = await api_response.json()
        
        # ═══ STEP 2: Get same data from Database ═══
        cursor = db_connection.cursor()
        query = "SELECT * FROM users WHERE id = %s"
        cursor.execute(query, (1,))
        db_row = cursor.fetchone()
        
        # ═══ STEP 3: Compare data ═══
        # Giả sử column order: id, name, email, age, status
        assert db_row is not None, "User should exist in database"
        
        # Compare fields (adjust indices based on actual schema)
        assert api_data['id'] == db_row[0], "ID should match"
        # Uncomment and adjust based on actual columns:
        # assert api_data['name'] == db_row[1], "Name should match"
        # assert api_data['email'] == db_row[2], "Email should match"
        
        cursor.close()
    
    async def test_transaction_rollback_on_error(
        self,
        db_connection,
        env_config: dict
    ):
        """
        TEST: Transaction rollback on error
        Purpose: Khi có lỗi, transaction phải rollback (không commit)
        """
        cursor = db_connection.cursor()
        
        # Get initial count
        count_query = "SELECT COUNT(*) FROM users"
        cursor.execute(count_query)
        initial_count = cursor.fetchone()[0]
        
        try:
            # Start transaction
            # Insert valid record
            insert_query = """
                INSERT INTO users (name, email, age, status)
                VALUES (%s, %s, %s, %s)
            """
            timestamp = int(time.time() * 1000)
            cursor.execute(insert_query,
                          ('Rollback Test', f'rollback-{timestamp}@test.com', 25, 'active'))
            
            # Try to insert invalid record (should fail)
            # This will raise an exception
            cursor.execute(insert_query,
                          ('Invalid', None, 25, 'active'))  # NULL email should fail
            
            # This should not execute
            db_connection.commit()
            
        except Exception:
            # Rollback on error
            db_connection.rollback()
        
        # Verify count unchanged (rollback successful)
        cursor.execute(count_query)
        final_count = cursor.fetchone()[0]
        
        assert final_count == initial_count, \
            "Count should be unchanged after rollback"
        
        cursor.close()
