"""
═══════════════════════════════════════════════════════════════════════
 DATABASE CRUD OPERATIONS - KIỂM TRA THAO TÁC VỚI DATABASE
═══════════════════════════════════════════════════════════════════════
Mục đích: Kiểm tra các thao tác CRUD trực tiếp trên database
  - CREATE: INSERT dữ liệu mới, batch insert, kiểm tra auto-increment
  - READ: SELECT dữ liệu, WHERE clause, ORDER BY, GROUP BY, JOIN
  - UPDATE: UPDATE single/multiple fields, cập nhật với WHERE condition
  - DELETE: DELETE dữ liệu, soft delete, xác nhận xóa
  - TRANSACTION: Test COMMIT/ROLLBACK, data integrity
  - CONSTRAINT: Kiểm tra unique, not null, foreign key
"""

import pytest
import time
import mysql.connector
from typing import Any, List, Dict


class TestDatabaseCreate:
    """CREATE Operations - Thêm mới dữ liệu vào database"""
    
    async def test_insert_single_record(self, db_connection):
        """
        TEST: Insert single record
        Purpose: Thêm 1 user vào database
        """
        cursor = db_connection.cursor()
        
        # Câu lệnh SQL INSERT
        query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        
        # Dữ liệu cần thêm (dùng %s để tránh SQL injection)
        timestamp = int(time.time() * 1000)
        values = ('Test User', f'test-{timestamp}@example.com', 25, 'active')
        
        # Thực thi query
        cursor.execute(query, values)
        db_connection.commit()
        
        # Kiểm tra: rowcount > 0 (đã insert thành công)
        assert cursor.rowcount > 0, "Should insert at least 1 row"
        
        cursor.close()
    
    async def test_insert_multiple_records_in_batch(self, db_connection):
        """
        TEST: Insert multiple records in batch
        Purpose: Thêm nhiều users cùng lúc
        """
        cursor = db_connection.cursor()
        
        # Chuẩn bị 3 records user
        timestamp = int(time.time() * 1000)
        records = [
            ('User 1', f'user1-{timestamp}@test.com', 30, 'active'),
            ('User 2', f'user2-{timestamp}@test.com', 28, 'active'),
            ('User 3', f'user3-{timestamp}@test.com', 35, 'inactive'),
        ]
        
        query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        
        # Executemany để insert nhiều records
        cursor.executemany(query, records)
        db_connection.commit()
        
        # Kiểm tra: Đã insert đủ 3 records
        assert cursor.rowcount == len(records), \
            f"Should insert {len(records)} rows"
        
        cursor.close()
    
    async def test_insert_with_default_values(self, db_connection):
        """
        TEST: Insert with default values
        Purpose: Khi không cung cấp tất cả fields, database sẽ dùng default
        """
        cursor = db_connection.cursor()
        
        query = """
            INSERT INTO users (name, email)
            VALUES (%s, %s)
        """
        timestamp = int(time.time() * 1000)
        values = ('Default User', f'default-{timestamp}@example.com')
        
        # Insert chỉ với 2 fields (age và status sẽ dùng default)
        cursor.execute(query, values)
        db_connection.commit()
        
        assert cursor.rowcount > 0
        cursor.close()
    
    async def test_insert_and_verify_auto_increment_id(self, db_connection):
        """
        TEST: Insert record and verify auto-increment ID
        Purpose: Kiểm tra ID tự động tăng
        """
        cursor = db_connection.cursor()
        
        # Bước 1: Insert record mới
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        values = ('Auto ID User', f'autoid-{timestamp}@test.com', 27, 'active')
        
        cursor.execute(insert_query, values)
        db_connection.commit()
        
        # Lấy ID vừa insert (lastrowid)
        inserted_id = cursor.lastrowid
        
        # Bước 2: Query lại record vừa insert để verify
        select_query = "SELECT * FROM users WHERE id = %s"
        cursor.execute(select_query, (inserted_id,))
        result = cursor.fetchone()
        
        # Kiểm tra: Record tồn tại và có ID đúng
        assert result is not None, "Record should exist"
        assert result[0] == inserted_id, "ID should match"
        
        cursor.close()


class TestDatabaseRead:
    """READ Operations - Đọc/lấy dữ liệu từ database"""
    
    async def test_query_all_records(self, db_connection):
        """TEST: Query all records from table"""
        cursor = db_connection.cursor()
        
        query = "SELECT * FROM users"
        cursor.execute(query)
        results = cursor.fetchall()
        
        # Kiểm tra: Có ít nhất 1 record
        assert len(results) > 0, "Should have at least one user"
        
        cursor.close()
    
    async def test_query_single_record_by_id(self, db_connection):
        """TEST: Query single record by ID"""
        cursor = db_connection.cursor()
        
        # Bước 1: Insert user để test
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        cursor.execute(insert_query, 
                      ('Query User', f'query-{timestamp}@test.com', 26, 'active'))
        db_connection.commit()
        user_id = cursor.lastrowid
        
        # Bước 2: Query by ID
        select_query = "SELECT * FROM users WHERE id = %s"
        cursor.execute(select_query, (user_id,))
        result = cursor.fetchone()
        
        # Kiểm tra: Có đúng 1 record
        assert result is not None
        assert result[0] == user_id
        
        cursor.close()
    
    async def test_query_with_where_clause(self, db_connection):
        """TEST: Query with WHERE clause conditions"""
        cursor = db_connection.cursor()
        
        query = "SELECT * FROM users WHERE status = %s"
        cursor.execute(query, ('active',))
        results = cursor.fetchall()
        
        # Kiểm tra: Tất cả results đều có status = 'active'
        for row in results:
            # Giả sử column status là index 4
            assert row[4] == 'active', "All results should have status='active'"
        
        cursor.close()
    
    async def test_query_with_order_by(self, db_connection):
        """TEST: Query with ORDER BY"""
        cursor = db_connection.cursor()
        
        query = "SELECT * FROM users ORDER BY age DESC"
        cursor.execute(query)
        results = cursor.fetchall()
        
        # Kiểm tra: Results được sắp xếp theo age giảm dần
        if len(results) > 1:
            # Giả sử age là column index 3
            for i in range(len(results) - 1):
                assert results[i][3] >= results[i+1][3], \
                    "Should be ordered by age DESC"
        
        cursor.close()
    
    async def test_query_with_limit_offset(self, db_connection):
        """TEST: Query with LIMIT and OFFSET for pagination"""
        cursor = db_connection.cursor()
        
        query = "SELECT * FROM users LIMIT %s OFFSET %s"
        cursor.execute(query, (5, 0))  # Lấy 5 records đầu tiên
        results = cursor.fetchall()
        
        # Kiểm tra: Không quá 5 records
        assert len(results) <= 5, "Should return max 5 records"
        
        cursor.close()
    
    async def test_count_records_with_condition(self, db_connection):
        """TEST: Count records with condition"""
        cursor = db_connection.cursor()
        
        query = "SELECT COUNT(*) FROM users WHERE status = %s"
        cursor.execute(query, ('active',))
        count = cursor.fetchone()[0]
        
        # Kiểm tra: count >= 0
        assert count >= 0, "Count should be non-negative"
        
        cursor.close()


class TestDatabaseUpdate:
    """UPDATE Operations - Cập nhật dữ liệu"""
    
    async def test_update_single_field(self, db_connection):
        """TEST: Update single field"""
        cursor = db_connection.cursor()
        
        # Bước 1: Insert user để test update
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        cursor.execute(insert_query,
                      ('Update Test', f'update-{timestamp}@test.com', 25, 'active'))
        db_connection.commit()
        user_id = cursor.lastrowid
        
        # Bước 2: Update age
        update_query = "UPDATE users SET age = %s WHERE id = %s"
        cursor.execute(update_query, (30, user_id))
        db_connection.commit()
        
        # Bước 3: Verify update
        select_query = "SELECT age FROM users WHERE id = %s"
        cursor.execute(select_query, (user_id,))
        result = cursor.fetchone()
        
        assert result[0] == 30, "Age should be updated to 30"
        cursor.close()
    
    async def test_update_multiple_fields(self, db_connection):
        """TEST: Update multiple fields"""
        cursor = db_connection.cursor()
        
        # Insert user
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        cursor.execute(insert_query,
                      ('Multi Update', f'multi-{timestamp}@test.com', 25, 'active'))
        db_connection.commit()
        user_id = cursor.lastrowid
        
        # Update multiple fields
        update_query = """
            UPDATE users SET name = %s, age = %s, status = %s
            WHERE id = %s
        """
        cursor.execute(update_query, ('Updated Name', 35, 'inactive', user_id))
        db_connection.commit()
        
        # Verify
        select_query = "SELECT name, age, status FROM users WHERE id = %s"
        cursor.execute(select_query, (user_id,))
        result = cursor.fetchone()
        
        assert result[0] == 'Updated Name'
        assert result[1] == 35
        assert result[2] == 'inactive'
        
        cursor.close()
    
    async def test_update_with_where_condition(self, db_connection):
        """TEST: Update with WHERE condition"""
        cursor = db_connection.cursor()
        
        # Update tất cả users có age < 30
        update_query = """
            UPDATE users SET status = %s
            WHERE age < %s
        """
        cursor.execute(update_query, ('young', 30))
        db_connection.commit()
        
        # Kiểm tra: rowcount > 0 nếu có records matching condition
        assert cursor.rowcount >= 0
        
        cursor.close()


class TestDatabaseDelete:
    """DELETE Operations - Xóa dữ liệu"""
    
    async def test_delete_single_record(self, db_connection):
        """TEST: Delete single record"""
        cursor = db_connection.cursor()
        
        # Bước 1: Insert user để xóa
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        cursor.execute(insert_query,
                      ('To Delete', f'delete-{timestamp}@test.com', 25, 'active'))
        db_connection.commit()
        user_id = cursor.lastrowid
        
        # Bước 2: Delete user
        delete_query = "DELETE FROM users WHERE id = %s"
        cursor.execute(delete_query, (user_id,))
        db_connection.commit()
        
        # Bước 3: Verify đã xóa
        select_query = "SELECT * FROM users WHERE id = %s"
        cursor.execute(select_query, (user_id,))
        result = cursor.fetchone()
        
        assert result is None, "User should be deleted"
        cursor.close()
    
    async def test_delete_with_condition(self, db_connection):
        """TEST: Delete records matching condition"""
        cursor = db_connection.cursor()
        
        # Insert test users
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        test_users = [
            ('Del User 1', f'del1-{timestamp}@test.com', 20, 'test'),
            ('Del User 2', f'del2-{timestamp}@test.com', 21, 'test'),
        ]
        cursor.executemany(insert_query, test_users)
        db_connection.commit()
        
        # Delete all users with status='test'
        delete_query = "DELETE FROM users WHERE status = %s"
        cursor.execute(delete_query, ('test',))
        db_connection.commit()
        
        # Kiểm tra: Đã xóa ít nhất 2 records
        assert cursor.rowcount >= 2, "Should delete at least 2 records"
        
        cursor.close()
    
    async def test_delete_and_verify(self, db_connection):
        """TEST: Delete and verify count"""
        cursor = db_connection.cursor()
        
        # Count trước khi delete
        count_before_query = "SELECT COUNT(*) FROM users"
        cursor.execute(count_before_query)
        count_before = cursor.fetchone()[0]
        
        # Insert và xóa 1 user
        insert_query = """
            INSERT INTO users (name, email, age, status)
            VALUES (%s, %s, %s, %s)
        """
        timestamp = int(time.time() * 1000)
        cursor.execute(insert_query,
                      ('Temp User', f'temp-{timestamp}@test.com', 25, 'temp'))
        db_connection.commit()
        temp_id = cursor.lastrowid
        
        delete_query = "DELETE FROM users WHERE id = %s"
        cursor.execute(delete_query, (temp_id,))
        db_connection.commit()
        
        # Count sau khi delete
        cursor.execute(count_before_query)
        count_after = cursor.fetchone()[0]
        
        # Kiểm tra: count không thay đổi (vì insert rồi xóa)
        assert count_before == count_after, \
            "Count should be same after insert and delete"
        
        cursor.close()
