#!/usr/bin/env python3
"""Simple demo test - Data generation & logging"""

import sys
sys.path.insert(0, '.')

from python_utils import Logger, DataGenerator

def main():
    """Run simple demo"""
    print("\n" + "="*50)
    print("✅ PYTHON UTILITIES TEST")
    print("="*50 + "\n")
    
    # Test Logger
    logger = Logger()
    logger.info("Test started")
    
    # Test Data Generators
    print("📊 Generating test data...\n")
    
    user = DataGenerator.user_data()
    print(f"✓ User generated: {user['email']}")
    print(f"  - Name: {user['firstName']} {user['lastName']}")
    print(f"  - Phone: {user['phone']}")
    
    contact = DataGenerator.contact_data()
    print(f"\n✓ Contact generated: {contact['email']}")
    print(f"  - Phone: {contact['phone']}")
    
    product = DataGenerator.product_data()
    print(f"\n✓ Product generated: {product['name']}")
    print(f"  - Price: ${product['price']}")
    print(f"  - SKU: {product['sku']}")
    
    order = DataGenerator.order_data()
    print(f"\n✓ Order generated: {order['orderId']}")
    print(f"  - Total: ${order['total']}")
    print(f"  - Status: {order['status']}")
    
    payment = DataGenerator.payment_data()
    print(f"\n✓ Payment data generated:")
    print(f"  - Cardholder: {payment['cardholderName']}")
    print(f"  - Card (last 4): {payment['cardNumber'][-4:]}")
    
    logger.info("Test completed successfully")
    
    print("\n" + "="*50)
    print("✅ ALL TESTS PASSED!")
    print("="*50 + "\n")

if __name__ == '__main__':
    main()
