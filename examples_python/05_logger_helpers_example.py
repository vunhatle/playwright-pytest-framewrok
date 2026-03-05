"""Example: Using Logger and Helpers"""
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, Logger
from python_utils.helpers import delay, retry_sync, generate_random_email, wait_until
from python_utils.data_generators import DataGenerator


class ApiTestPage(BasePage):
    """Page for API testing"""
    
    API_ENDPOINT = 'https://api.example.com'
    USER_LIST_TABLE = 'table tbody tr'
    LOAD_MORE_BUTTON = 'button.load-more'
    LOADING_SPINNER = '.spinner'
    
    async def load_more_data(self) -> None:
        """Load more data"""
        await self.click(self.LOAD_MORE_BUTTON)
        await self.wait_for_element(self.LOADING_SPINNER, timeout=5000)
        
        # Wait for loading to complete
        def is_loading_done():
            # This would check if loading is done
            return True
        
        wait_until(is_loading_done, timeout_seconds=10)


async def example_logger_helpers():
    """Example using Logger and Helper functions"""
    logger = Logger()
    
    logger.info('Starting test with helpers')
    
    # Example 1: Generate test data
    print('\n--- Example 1: Data Generation ---')
    user1 = DataGenerator.user_data()
    user2 = DataGenerator.user_data()
    
    logger.info(f'Generated users', context={
        'user1_email': user1['email'],
        'user2_email': user2['email']
    })
    print(f'User 1: {user1["email"]}')
    print(f'User 2: {user2["email"]}')
    
    # Example 2: Generate various data types
    print('\n--- Example 2: Various Data Generators ---')
    
    contact = DataGenerator.contact_data()
    logger.info(f'Generated contact', context={'email': contact['email']})
    print(f'Contact: {contact["email"]} - {contact["phone"]}')
    
    product = DataGenerator.product_data()
    logger.info(f'Generated product', context={'name': product['name'], 'price': product['price']})
    print(f'Product: {product["name"]} - ${product["price"]}')
    
    order = DataGenerator.order_data()
    logger.info(f'Generated order', context={'orderId': order['orderId']})
    print(f'Order: {order["orderId"]} - ${order["total"]}')
    
    # Example 3: Using delay
    print('\n--- Example 3: Using delay ---')
    logger.info('Waiting for 2 seconds')
    await delay(2000)
    logger.info('Done waiting')
    
    # Example 4: Using retry_sync
    print('\n--- Example 4: Using retry_sync ---')
    counter = 0
    
    def flaky_operation():
        nonlocal counter
        counter += 1
        logger.info(f'Attempt {counter}', context={'operation': 'flaky_test'})
        if counter < 3:
            raise Exception('Temporary failure')
        return 'Success!'
    
    try:
        result = retry_sync(flaky_operation, max_retries=5, delay_ms=500)
        logger.info(f'Operation succeeded: {result}')
        print(f'✓ Retry succeeded after {counter} attempts: {result}')
    except Exception as e:
        logger.error(f'Operation failed: {str(e)}')
    
    # Example 5: Generate multiple user accounts
    print('\n--- Example 5: Generate Multiple Users ---')
    users = [DataGenerator.user_data() for _ in range(3)]
    logger.info(f'Generated {len(users)} users')
    for i, user in enumerate(users, 1):
        print(f'{i}. {user["email"]} - {user["firstName"]} {user["lastName"]}')
    
    # Example 6: Generate payment data
    print('\n--- Example 6: Payment Data ---')
    payment = DataGenerator.payment_data()
    logger.info(f'Generated payment data')
    print(f'Card: {payment["cardNumber"][-4:]} (last 4 digits)')
    print(f'Holder: {payment["cardholderName"]}')
    print(f'Expiry: {payment["expiryDate"]}')
    
    logger.info('Test completed successfully')


if __name__ == '__main__':
    asyncio.run(example_logger_helpers())
