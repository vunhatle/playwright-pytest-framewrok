"""Data generators for test automation"""
from datetime import datetime, timedelta
from enum import Enum
from typing import Dict, List, Any
import random
import string
from .helpers import generate_random_string, generate_random_email, generate_random_phone


class DataGenerator:
    """Generate test data"""
    
    @staticmethod
    def user_data(username: str = '', email: str = '', password: str = '') -> Dict[str, str]:
        """Generate user registration data"""
        return {
            'username': username or f'user_{generate_random_string(8)}',
            'email': email or generate_random_email(),
            'password': password or generate_random_string(12),
            'firstName': f'First{generate_random_string(4)}',
            'lastName': f'Last{generate_random_string(4)}',
            'phone': generate_random_phone(),
        }
    
    @staticmethod
    def login_data(email: str = '', password: str = '') -> Dict[str, str]:
        """Generate login data"""
        return {
            'email': email or generate_random_email(),
            'password': password or generate_random_string(12),
        }
    
    @staticmethod
    def contact_data() -> Dict[str, str]:
        """Generate contact form data"""
        return {
            'firstName': f'First{generate_random_string(4)}',
            'lastName': f'Last{generate_random_string(4)}',
            'email': generate_random_email(),
            'phone': generate_random_phone(),
            'message': f'This is a test message: {generate_random_string(50)}',
        }
    
    @staticmethod
    def product_data() -> Dict[str, Any]:
        """Generate product data"""
        return {
            'name': f'Product_{generate_random_string(8)}',
            'description': f'Product description: {generate_random_string(50)}',
            'price': round(random.uniform(10, 1000), 2),
            'quantity': random.randint(1, 100),
            'sku': f'SKU_{generate_random_string(8).upper()}',
            'category': random.choice(['Electronics', 'Clothing', 'Books', 'Home']),
        }
    
    @staticmethod
    def order_data() -> Dict[str, Any]:
        """Generate order data"""
        return {
            'orderId': f'ORD_{generate_random_string(8).upper()}',
            'customerId': random.randint(1000, 9999),
            'total': round(random.uniform(50, 5000), 2),
            'items': random.randint(1, 10),
            'status': random.choice(['Pending', 'Processing', 'Shipped', 'Delivered']),
            'date': datetime.now().isoformat(),
        }
    
    @staticmethod
    def address_data() -> Dict[str, str]:
        """Generate address data"""
        return {
            'street': f'{random.randint(1, 999)} {generate_random_string(10)} Street',
            'city': f'{generate_random_string(8)}ville',
            'state': generate_random_string(2).upper(),
            'zipCode': ''.join(random.choices(string.digits, k=5)),
            'country': 'United States',
        }
    
    @staticmethod
    def date_range(days: int = 30) -> Dict[str, str]:
        """Generate date range"""
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        return {
            'startDate': start_date.strftime('%Y-%m-%d'),
            'endDate': end_date.strftime('%Y-%m-%d'),
        }
    
    @staticmethod
    def search_queries(count: int = 5) -> List[str]:
        """Generate random search queries"""
        queries = [
            'Automation testing',
            'Web development',
            'Python programming',
            'Quality assurance',
            'Software testing',
            'API testing',
            'Performance testing',
            'Security testing',
        ]
        return random.sample(queries, min(count, len(queries)))
    
    @staticmethod
    def csv_data(rows: int = 10, columns: int = 5) -> List[Dict[str, str]]:
        """Generate CSV data"""
        data = []
        for _ in range(rows):
            row = {f'Column_{i}': generate_random_string(8) for i in range(columns)}
            data.append(row)
        return data
    
    @staticmethod
    def payment_data() -> Dict[str, str]:
        """Generate payment card data"""
        return {
            'cardNumber': ''.join(random.choices(string.digits, k=16)),
            'cardholderName': f'{generate_random_string(6)} {generate_random_string(6)}',
            'expiryDate': f'{random.randint(1, 12):02d}/{random.randint(25, 35)}',
            'cvv': ''.join(random.choices(string.digits, k=3)),
        }
    
    @staticmethod
    def pagination_data() -> Dict[str, int]:
        """Generate pagination parameters"""
        return {
            'page': random.randint(1, 10),
            'pageSize': random.choice([10, 25, 50, 100]),
            'offset': random.randint(0, 100),
            'limit': random.randint(5, 50),
        }
