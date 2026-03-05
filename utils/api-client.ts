// ═══════════════════════════════════════════════════════════════════════════
//  API CLIENT - WRAPPER AROUND PLAYWRIGHT API REQUESTS
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Helper class để gọi API endpoints dễ dàng
//   - GET: Lấy dữ liệu từ API
//   - POST: Gửi dữ liệu tới API (create new)
//   - PUT: Cập nhật dữ liệu (full update)
//   - PATCH: Cập nhật dữ liệu (partial update)
//   - DELETE: Xóa dữ liệu
//   - Reusable across all tests

/**
 * API CLIENT - WRAPPER CHO PLAYWRIGHT API REQUESTS
 * Purpose: Centralize HTTP requests (GET, POST, PUT, DELETE)
 * Benefits: Type-safe, reusable, consistent error handling
 */
import { APIRequestContext } from '@playwright/test';

// Interface: Request options (headers, body, timeout)
export interface RequestOptions {
  // Optional headers (e.g., Authorization, Content-Type)
  headers?: Record<string, string>;
  // Request body (JSON data)
  body?: any;
  // Request timeout (milliseconds)
  timeout?: number;
}

// Interface: API Response format (status, body, headers)
export interface ApiResponse<T = any> {
  // HTTP status code (200, 201, 404, 500, etc.)
  status: number;
  // Response body (JSON parsed)
  body: T;
  // Response headers
  headers: Record<string, string>;
}

// Class: API Client wrapper
export class ApiClient {
  // Constructor: Inject Playwright's APIRequestContext + baseURL
  constructor(private request: APIRequestContext, private baseURL: string) {}

  /**
   * GET REQUEST - Lấy dữ liệu từ API
   * Usage: const response = await apiClient.get('/users');
   */
  async get<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Gọi Playwright's request.get() method
    const response = await this.request.get(
      `${this.baseURL}${endpoint}`,
      {
        // Pass custom headers (e.g., Authorization)
        headers: options?.headers,
        // Request timeout
        timeout: options?.timeout,
      }
    );

    // Return object: { status, body (JSON parsed), headers }
    return {
      status: response.status(),
      body: await response.json(),
      headers: response.headers() as Record<string, string>,
    };
  }

  /**
   * POST REQUEST - Gửi dữ liệu tới API (CREATE)
   * Usage: const response = await apiClient.post('/users', { body: newUser });
   */
  async post<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Gọi Playwright's request.post() method
    const response = await this.request.post(
      `${this.baseURL}${endpoint}`,
      {
        headers: {
          // Set Content-Type: application/json (default cho POST)
          'Content-Type': 'application/json',
          // Merge với custom headers
          ...options?.headers,
        },
        // Request body (JSON)
        data: options?.body,
        // Request timeout
        timeout: options?.timeout,
      }
    );

    // Return object: { status, body (JSON parsed), headers }
    return {
      status: response.status(),
      body: await response.json(),
      headers: response.headers() as Record<string, string>,
    };
  }

  /**
   * PUT REQUEST - Cập nhật dữ liệu toàn bộ (FULL UPDATE)
   * Usage: const response = await apiClient.put('/users/1', { body: updatedUser });
   * Khác với PATCH: PUT thay thế toàn bộ resource, PATCH chỉ thay đổi fields
   */
  async put<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Gọi Playwright's request.put() method
    const response = await this.request.put(
      `${this.baseURL}${endpoint}`,
      {
        headers: {
          // Set Content-Type: application/json
          'Content-Type': 'application/json',
          // Merge custom headers
          ...options?.headers,
        },
        // Request body (updated data)
        data: options?.body,
        // Request timeout
        timeout: options?.timeout,
      }
    );

    // Return: { status, body, headers }
    return {
      status: response.status(),
      body: await response.json(),
      headers: response.headers() as Record<string, string>,
    };
  }

  /**
   * DELETE REQUEST - Xóa dữ liệu từ API
   * Usage: const response = await apiClient.delete('/users/1');
   */
  async delete<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Gọi Playwright's request.delete() method
    const response = await this.request.delete(
      `${this.baseURL}${endpoint}`,
      {
        // Custom headers (e.g., Authorization)
        headers: options?.headers,
        // Request timeout
        timeout: options?.timeout,
      }
    );

    return {
      status: response.status(),
      body: await response.json(),
      headers: response.headers() as Record<string, string>,
    };
  }

  /**
   * Make PATCH request
   */
  async patch<T = any>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    const response = await this.request.patch(
      `${this.baseURL}${endpoint}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        data: options?.body,
        timeout: options?.timeout,
      }
    );

    return {
      status: response.status(),
      body: await response.json(),
      headers: response.headers() as Record<string, string>,
    };
  }
}
