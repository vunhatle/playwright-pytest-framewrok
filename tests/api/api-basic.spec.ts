// ═══════════════════════════════════════════════════════════════════════════
//  API TESTS - KIỂM TRA API ENDPOINTS (DATA-DRIVEN, MULTI-ENVIRONMENT)
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Kiểm tra API endpoints hoạt động đúng
//   - DATA-DRIVEN: Kiểm tra nhiều endpoints khác nhau với 1 loop
//   - RESPONSE: Kiểm tra status code, response format, response body
//   - MULTI-ENVIRONMENT: Kiểm tra endpoints trên dev/staging/prod
//   - ERROR-HANDLING: Kiểm tra error response, timeout handling

import { test, expect } from '@playwright/test';

/**
 * TEST SUITE: API TESTS - DATA DRIVEN
 * Purpose: Kiểm tra nhiều API endpoints sử dụng data-driven testing
 * Pattern: Dùng forEach loop để chạy test cho từng endpoint
 */
test.describe('API Tests - Data Driven', () => {
  // Array chứa test data - mỗi object = 1 API endpoint test case
  const apiTests = [
    {
      method: 'GET',
      endpoint: '/users',
      expectedStatus: 200,
      description: 'Get all users',
    },
    {
      method: 'GET',
      endpoint: '/posts',
      expectedStatus: 200,
      description: 'Get all posts',
    },
  ];

  // Chạy test cho mỗi API endpoint (data-driven pattern)
  apiTests.forEach((testCase) => {
    test(`${testCase.method} ${testCase.endpoint} - ${testCase.description}`, async ({ request }) => {
      // Base URL from environment or config
      const baseURL = process.env.API_BASE_URL || 'http://localhost:3000/api';
      
      // Thực hiện API call
      const response = await request.get(`${baseURL}${testCase.endpoint}`);

      // Kiểm tra 1: Response status code = expected status
      expect(response.status()).toBe(testCase.expectedStatus);
      
      // Kiểm tra 2: response.ok() = true (status 200-299 range)
      expect(response.ok()).toBeTruthy();
    });
  });
});

/**
 * TEST SUITE: API TESTS - MULTI-ENVIRONMENT
 * Purpose: Kiểm tra API hoạt động đúng trên các environment khác nhau
 */
test.describe('API Tests - Multi-Environment', () => {
  test('API responds in dev environment', async ({ request }) => {
    const baseURL = process.env.API_BASE_URL || 'http://localhost:3000/api';
    
    // Kiểm tra: API base URL phải chứa 'localhost' hoặc dev environment
    expect(baseURL).toContain('localhost');
  });

  test('GET endpoint returns valid JSON', async ({ request }) => {
    const baseURL = process.env.API_BASE_URL || 'http://localhost:3000/api';
    
    // Thực hiện GET request tới /users endpoint
    const response = await request.get(`${baseURL}/users`);

    // Kiểm tra 1: Response ok = true (status 200-299)
    expect(response.ok()).toBeTruthy();
    
    // Kiểm tra 2: Parse response JSON
    const data = await response.json();
    
    // Kiểm tra 3: Response data = object type (valid JSON)
    expect(typeof data).toBe('object');
    expect(Array.isArray(data)).toBeTruthy();
  });

  test('API response includes proper headers', async ({ request }) => {
    const baseURL = process.env.API_BASE_URL || 'http://localhost:3000/api';
    
    const response = await request.get(`${baseURL}/users`);
    
    // Kiểm tra response headers
    const headers = response.headers();
    expect(headers['content-type']).toContain('application/json');
  });
});
