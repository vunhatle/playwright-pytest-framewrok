"""Example: Data-driven testing with multiple test cases"""
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, CustomAssertions, Logger
from python_utils.data_generators import DataGenerator
from python_utils.helpers import retry


class ProductPage(BasePage):
    """E-commerce product page"""
    
    PRODUCT_CARD = '.product-card'
    PRODUCT_PRICE = '.product-price'
    ADD_TO_CART = 'button[aria-label="Add to cart"]'
    CART_COUNT = '.cart-count'
    SUCCESS_TOAST = '.toast-success'
    
    async def add_product_to_cart(self, product_index: int = 0) -> None:
        """Add product to cart"""
        products = self.page.locator(self.PRODUCT_CARD)
        product = products.nth(product_index)
        
        add_button = product.locator(self.ADD_TO_CART)
        await add_button.click()
        await self.wait_for_element(self.SUCCESS_TOAST)
    
    async def get_product_prices(self) -> list:
        """Get all product prices"""
        prices_text = await self.get_all_text(self.PRODUCT_PRICE)
        return [float(p.replace('$', '')) for p in prices_text]
    
    async def get_cart_count(self) -> int:
        """Get items in cart"""
        count_text = await self.get_text(self.CART_COUNT)
        return int(count_text)


async def example_data_driven_test():
    """Example data-driven test with multiple products"""
    logger = Logger()
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        page = await browser.new_page()
        
        product_page = ProductPage(page)
        
        # Navigate to shop
        await product_page.goto('https://example.com/shop')
        
        # Test data: products to add
        test_cases = [
            {'index': 0, 'name': 'Product 1'},
            {'index': 1, 'name': 'Product 2'},
            {'index': 2, 'name': 'Product 3'},
        ]
        
        for i, test_case in enumerate(test_cases, 1):
            logger.info(f'Test case {i}: Adding {test_case["name"]} to cart')
            
            try:
                # Add product with retry
                await retry(
                    lambda idx=test_case['index']: product_page.add_product_to_cart(idx),
                    max_retries=3
                )
                
                # Verify cart updated
                cart_count = await product_page.get_cart_count()
                logger.info(f'Cart now has {cart_count} items', 
                           context={'product': test_case['name']})
                
                CustomAssertions.assert_equals(cart_count, i)
                print(f'✓ {test_case["name"]} added successfully')
                
            except Exception as e:
                logger.error(f'Failed to add {test_case["name"]}: {str(e)}')
                raise
        
        # Get final prices
        prices = await product_page.get_product_prices()
        logger.info(f'Product prices: {prices}')
        
        print(f'✓ Data-driven test completed! Added {len(test_cases)} products')
        
        await browser.close()


if __name__ == '__main__':
    asyncio.run(example_data_driven_test())
