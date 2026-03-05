// ═══════════════════════════════════════════════════════════════════════
//  API CRUD OPERATIONS - TESTS KIỂM TRA CÁC THAO TÁC
// ═══════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra đầy đủ các thao tác CRUD (Create/Read/Update/Delete)
//   - CREATE: Thêm mới user, batch insert, validate dữ liệu không hợp lệ
//   - READ: Lấy tất cả user, lấy user theo ID, lọc dữ liệu
//   - UPDATE: Cập nhật một hoặc nhiều field, cập nhật user không tồn tại
//   - DELETE: Xóa user, xác nhận xóa, xóa user không tồn tại

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';

test.describe('API CRUD Operations', () => {
  test.describe('CREATE Operations', () => {
    test('POST - Create new user', async ({ request }) => {
      // Chuẩn bị dữ liệu user mới cần thêm
      const newUser = {
        name: 'Test User',
        email: 'test@example.com',
        age: 25,
      };

      // Gọi API POST để thêm user mới
      const response = await request.post(`${BASE_URL}/users`, {
        data: newUser,
      });

      // Kiểm tra kết quả:
      // - Status code phải là 201 (Created)
      expect(response.status()).toBe(201);
      
      // - Response phải có property 'id'
      const body = await response.json();
      expect(body).toHaveProperty('id');
      
      // - Dữ liệu trả về phải khớp với dữ liệu gửi đi
      expect(body.name).toBe(newUser.name);
      expect(body.email).toBe(newUser.email);
    });

    test('POST - Create multiple users', async ({ request }) => {
      // Chuẩn bị danh sách nhiều user cần thêm
      const users = [
        { name: 'User One', email: 'user1@test.com', age: 30 },
        { name: 'User Two', email: 'user2@test.com', age: 28 },
        { name: 'User Three', email: 'user3@test.com', age: 35 },
      ];

      // Vòng lặp thêm từng user
      for (const user of users) {
        const response = await request.post(`${BASE_URL}/users`, {
          data: user,
        });

        // Kiểm tra: Status 201 và dữ liệu đúng
        expect(response.status()).toBe(201);
        const body = await response.json();
        expect(body.name).toBe(user.name);
      }
    });

    test('POST - Create user with invalid data', async ({ request }) => {
      // Chuẩn bị dữ liệu không hợp lệ
      const invalidUser = {
        email: 'invalid-email-without-domain', // Email sai định dạng
        age: -5, // Age không thể âm
      };

      // Gọi API POST với dữ liệu không hợp lệ
      const response = await request.post(`${BASE_URL}/users`, {
        data: invalidUser,
      });

      // Kiểm tra: Phải trả về lỗi 400 (Bad Request)
      expect(response.status()).toBe(400);
    });
  });

  test.describe('READ Operations', () => {
    test('GET - Retrieve all users', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/users`);

      expect(response.status()).toBe(200);
      
      const body = await response.json();
      expect(Array.isArray(body)).toBeTruthy();
      expect(body.length).toBeGreaterThan(0);
    });

    test('GET - Retrieve user by ID', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/users/1`);

      expect(response.status()).toBe(200);
      
      const body = await response.json();
      expect(body).toHaveProperty('id');
      expect(body.id).toBe(1);
    });

    test('GET - Retrieve non-existent user returns 404', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/users/999999`);

      expect(response.status()).toBe(404);
    });
  });

  test.describe('UPDATE Operations', () => {
    test('PUT - Update user', async ({ request }) => {
      const updateData = {
        name: 'Updated Name',
        email: 'updated@example.com',
        age: 30,
      };

      const response = await request.put(`${BASE_URL}/users/1`, {
        data: updateData,
      });

      expect([200, 204]).toContain(response.status());
    });

    test('PATCH - Partial update user', async ({ request }) => {
      const updateData = {
        age: 35,
      };

      const response = await request.patch(`${BASE_URL}/users/1`, {
        data: updateData,
      });

      expect([200, 204]).toContain(response.status());
    });

    test('PUT - Update non-existent user returns 404', async ({ request }) => {
      const updateData = {
        name: 'Test',
        email: 'test@example.com',
        age: 25,
      };

      const response = await request.put(`${BASE_URL}/users/999999`, {
        data: updateData,
      });

      expect(response.status()).toBe(404);
    });
  });

  test.describe('DELETE Operations', () => {
    test('DELETE - Delete user', async ({ request }) => {
      // Bước 1: Tạo user mới để xóa
      const createResponse = await request.post(`${BASE_URL}/users`, {
        data: {
          name: 'To Delete',
          email: 'delete@test.com',
          age: 25,
        },
      });
      
      const createdUser = await createResponse.json();
      const userId = createdUser.id;

      // Bước 2: Xóa user vừa tạo
      const deleteResponse = await request.delete(`${BASE_URL}/users/${userId}`);
      
      // Kiểm tra: Status code phải là 200 hoặc 204
      expect([200, 204]).toContain(deleteResponse.status());

      // Bước 3: Xác nhận user đã bị xóa (GET should return 404)
      const getResponse = await request.get(`${BASE_URL}/users/${userId}`);
      expect(getResponse.status()).toBe(404);
    });

    test('DELETE - Delete non-existent user returns 404', async ({ request }) => {
      const response = await request.delete(`${BASE_URL}/users/999999`);

      expect(response.status()).toBe(404);
    });
  });
});
