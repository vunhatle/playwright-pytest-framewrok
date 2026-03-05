// ═══════════════════════════════════════════════════════════════════════════
//  DATABASE CONFIG - CẤU HÌNH KẾT NỐI & QUERY DATABASE
// ═══════════════════════════════════════════════════════════════════════════
// Mục đích: Helper functions để kết nối, thực thi query trong MySQL
//   - initializePool: Khởi tạo connection pool (reuse connections)
//   - getPool: Lấy pool hiện tại
//   - executeQuery: Thực thi query SELECT (return multiple rows)
//   - executeQueryOne: Thực thi query SELECT (return 1 row)
//   - closePool: Đóng tất cả connections

import mysql from 'mysql2/promise';
import { EnvironmentConfig } from './environments';

// Global variable: Connection pool (reuse across tests)
let connectionPool: mysql.Pool | null = null;

/**
 * KHỞI TẠO CONNECTION POOL
 * Purpose: Tạo pool connections tới MySQL (reuse connections = fast)
 * Config:
 *   - host/port: MySQL server address
 *   - user/password: MySQL credentials
 *   - database: Database name
 *   - connectionLimit: Max connections trong pool (default 5-10)
 *   - enableKeepAlive: Giữ connections sống lâu hơn
 */
export async function initializePool(config: EnvironmentConfig): Promise<mysql.Pool> {
  // Kiểm tra pool đã tạo rồi? Nếu có, return luôn (không tạo lại)
  if (connectionPool) {
    return connectionPool;
  }

  // Tạo pool connections tới MySQL
  connectionPool = mysql.createPool({
    // MySQL server address
    host: config.dbHost,
    // MySQL port (default 3306)
    port: config.dbPort,
    // MySQL username
    user: config.dbUser,
    // MySQL password
    password: config.dbPassword,
    // Database name (e.g., "test_db")
    database: config.dbName,
    // Chờ connection available (không error nếu pool busy)
    waitForConnections: true,
    // Max connections trong pool (giảm memory, tăng performance)
    connectionLimit: config.dbPool.max,
    // Queue limit (0 = unlimited queue)
    queueLimit: 0,
    // Giữ connection sống lâu hơn (prevent MySQL close)
    enableKeepAlive: true,
    // Delay trước keep-alive ping
    keepAliveInitialDelay: 0,
  });

  // Log: Đã khởi tạo pool cho environment nào (dev/staging/prod)
  console.log(`Database pool initialized for ${config.name} environment`);
  return connectionPool;
}

/**
 * LẤY CONNECTION POOL HIỆN TẠI
 * Purpose: Lấy pool đã khởi tạo (dùng cho queries)
 * Throws: Error nếu pool chưa khởi tạo
 */
export function getPool(): mysql.Pool {
  // Kiểm tra pool có tồn tại không
  if (!connectionPool) {
    // Nếu không, throw error (phải call initializePool trước)
    throw new Error('Database pool not initialized. Call initializePool first.');
  }
  return connectionPool;
}

/**
 * THỰC THI QUERY SELECT (MULTIPLE ROWS)
 * Purpose: Lấy nhiều rows từ database
 * Params:
 *   - sql: SQL query (có thể có ? placeholders)
 *   - values: Array values để thay vào ? (prevent SQL injection)
 * Returns: Array<T> (e.g., T[] = rows)
 * Example:
 *   const users = await executeQuery<User>(
 *     'SELECT * FROM users WHERE age > ?',
 *     [18]
 *   );
 */
export async function executeQuery<T>(
  sql: string,
  values?: any[]
): Promise<T[]> {
  // Lấy pool connections
  const pool = getPool();
  // Lấy 1 connection từ pool
  const connection = await pool.getConnection();
  
  try {
    // Thực thi query (connection.execute = prepared statement = safe SQL injection)
    const [results] = await connection.execute(sql, values);
    // Return results as array type T[]
    return results as T[];
  } finally {
    // Release connection về pool (cho test khác dùng)
    connection.release();
  }
}

/**
 * THỰC THI QUERY SELECT (1 ROW)
 * Purpose: Lấy 1 row từ database (e.g., SELECT * WHERE id = 1)
 * Params:
 *   - sql: SQL query
 *   - values: Placeholder values
 * Returns: T | null (1 object hoặc null nếu không tìm thấy)
 * Example:
 *   const user = await executeQueryOne<User>(
 *     'SELECT * FROM users WHERE id = ?',
 *     [userId]
 *   );
 */
export async function executeQueryOne<T>(
  sql: string,
  values?: any[]
): Promise<T | null> {
  // Lấy kết quả qua executeQuery
  const results = await executeQuery<T>(sql, values);
  // Return row đầu tiên nếu có, null nếu không
  return results.length > 0 ? results[0] : null;
}

/**
 * ĐÓNG CONNECTION POOL
 * Purpose: Đóng tất cả connections, cleanup resources
 * Usage: Gọi trong test.afterAll() hoặc test.afterEach()
 */
export async function closePool(): Promise<void> {
  // Kiểm tra pool tồn tại
  if (connectionPool) {
    // Đóng pool (close tất cả connections)
    await connectionPool.end();
    // Set pool = null (mark đã đóng)
    connectionPool = null;
    // Log: Pool đã đóng
    console.log('Database pool closed');
  }
}

/**
 * LẤY RAW CONNECTION (CHO TRANSACTIONS)
 * Purpose: Lấy 1 connection để dùng cho TRANSACTION (BEGIN/COMMIT/ROLLBACK)
 * Returns: PoolConnection (chứa transaction methods)
 * Example:
 *   const conn = await getConnection();
 *   await conn.beginTransaction();
 *   await conn.execute('INSERT INTO users ...');
 *   await conn.commit();
 *   conn.release();
 */
export async function getConnection(): Promise<mysql.PoolConnection> {
  // Lấy pool
  const pool = getPool();
  // Lấy 1 connection từ pool (raw connection)
  return pool.getConnection();
}

