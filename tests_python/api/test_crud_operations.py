"""
═══════════════════════════════════════════════════════════════════════
 API CRUD OPERATIONS - TESTS KIỂM TRA CÁC THAO TÁC
═══════════════════════════════════════════════════════════════════════
Mục đích: Kiểm tra đầy đủ các thao tác CRUD (Create/Read/Update/Delete)
  - CREATE: Thêm mới user, batch insert, validate dữ liệu không hợp lệ
  - READ: Lấy tất cả user, lấy user theo ID, lọc dữ liệu
  - UPDATE: Cập nhật một hoặc nhiều field, cập nhật user không tồn tại
  - DELETE: Xóa user, xác nhận xóa, xóa user không tồn tại
"""

import pytest
from playwright.async_api import APIRequestContext


class TestCreateOperations:
    """CREATE Operations - Thêm mới dữ liệu"""
    
    async def test_create_new_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Create new user
        Purpose: Kiểm tra API có thể tạo user mới và trả về dữ liệu đúng
        """
        # Chuẩn bị dữ liệu user mới cần thêm
        new_user = {
            "name": "Test User",
            "email": "test@example.com",
            "age": 25
        }
        
        # Gọi API POST để thêm user mới
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.post(url, data=new_user)
        
        # Kiểm tra kết quả:
        # - Status code phải là 201 (Created - Tạo thành công)
        assert response.status == 201, f"Expected 201, got {response.status}"
        
        # - Response body phải có 'id'
        body = await response.json()
        assert 'id' in body, "Response should contain 'id'"
        
        # - Dữ liệu trả về phải khớp với dữ liệu gửi đi
        assert body['name'] == new_user['name'], "Name mismatch"
    
    async def test_create_multiple_users(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Create multiple users
        Purpose: Kiểm tra thêm nhiều users liên tiếp
        """
        # Chuẩn bị danh sách nhiều user cần thêm
        users = [
            {"name": "User One", "email": "user1@test.com", "age": 30},
            {"name": "User Two", "email": "user2@test.com", "age": 28},
            {"name": "User Three", "email": "user3@test.com", "age": 35},
        ]
        
        # Vòng lặp thêm từng user
        for user in users:
            url = f"{env_config['apiBaseURL']}/users"
            response = await api_request.post(url, data=user)
            
            # Kiểm tra: Status 201 và dữ liệu đúng
            assert response.status == 201
            body = await response.json()
            assert body['name'] == user['name']
    
    async def test_create_user_with_invalid_data(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """
        TEST: POST - Create user with invalid data
        Purpose: Kiểm tra API reject dữ liệu không hợp lệ
        """
        # Chuẩn bị dữ liệu không hợp lệ
        invalid_user = {
            "email": "invalid-email-without-domain",  # Email sai định dạng
            "age": -5  # Age không thể âm
        }
        
        # Gọi API POST với dữ liệu không hợp lệ
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.post(url, data=invalid_user)
        
        # Kiểm tra: Phải trả về lỗi 400 (Bad Request)
        assert response.status == 400, \
            f"Expected 400 for invalid data, got {response.status}"


class TestReadOperations:
    """READ Operations - Đọc/lấy dữ liệu"""
    
    async def test_retrieve_all_users(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: GET - Retrieve all users"""
        url = f"{env_config['apiBaseURL']}/users"
        response = await api_request.get(url)
        
        assert response.status == 200
        body = await response.json()
        assert isinstance(body, list), "Response should be a list"
        assert len(body) > 0, "Should have at least one user"
    
    async def test_retrieve_user_by_id(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: GET - Retrieve user by ID"""
        url = f"{env_config['apiBaseURL']}/users/1"
        response = await api_request.get(url)
        
        assert response.status == 200
        body = await response.json()
        assert 'id' in body, "Response should contain 'id'"
        assert body['id'] == 1, "ID should match"
    
    async def test_retrieve_nonexistent_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: GET - Retrieve non-existent user returns 404"""
        url = f"{env_config['apiBaseURL']}/users/999999"
        response = await api_request.get(url)
        
        assert response.status == 404, \
            f"Expected 404 for non-existent user, got {response.status}"


class TestUpdateOperations:
    """UPDATE Operations - Cập nhật dữ liệu"""
    
    async def test_update_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: PUT/PATCH - Update user"""
        update_data = {
            "name": "Updated Name",
            "age": 30
        }
        
        url = f"{env_config['apiBaseURL']}/users/1"
        response = await api_request.put(url, data=update_data)
        
        assert response.status in [200, 204], \
            f"Expected 200 or 204, got {response.status}"
    
    async def test_partial_update_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: PATCH - Partial update user"""
        update_data = {"age": 35}
        
        url = f"{env_config['apiBaseURL']}/users/1"
        response = await api_request.patch(url, data=update_data)
        
        assert response.status in [200, 204], \
            f"Expected 200 or 204, got {response.status}"


class TestDeleteOperations:
    """DELETE Operations - Xóa dữ liệu"""
    
    async def test_delete_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: DELETE - Delete user"""
        # Bước 1: Tạo user mới để xóa
        create_url = f"{env_config['apiBaseURL']}/users"
        create_response = await api_request.post(
            create_url,
            data={"name": "To Delete", "email": "delete@test.com", "age": 25}
        )
        created_user = await create_response.json()
        user_id = created_user['id']
        
        # Bước 2: Xóa user vừa tạo
        delete_url = f"{env_config['apiBaseURL']}/users/{user_id}"
        delete_response = await api_request.delete(delete_url)
        
        # Kiểm tra: Status code phải là 200 hoặc 204
        assert delete_response.status in [200, 204], \
            f"Expected 200 or 204, got {delete_response.status}"
        
        # Bước 3: Xác nhận user đã bị xóa (GET should return 404)
        get_url = f"{env_config['apiBaseURL']}/users/{user_id}"
        get_response = await api_request.get(get_url)
        assert get_response.status == 404, "User should be deleted"
    
    async def test_delete_nonexistent_user(
        self,
        api_request: APIRequestContext,
        env_config: dict
    ):
        """TEST: DELETE - Delete non-existent user returns 404"""
        url = f"{env_config['apiBaseURL']}/users/999999"
        response = await api_request.delete(url)
        
        assert response.status == 404, \
            f"Expected 404, got {response.status}"
