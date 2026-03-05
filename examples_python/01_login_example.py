"""Example: Basic page automation with BasePage"""
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, CustomAssertions
from python_utils.data_generators import DataGenerator


class LoginPage(BasePage):
    """Login page object"""
    
    EMAIL_INPUT = 'input[type="email"]'
    PASSWORD_INPUT = 'input[type="password"]'
    LOGIN_BUTTON = 'button[type="submit"]'
    ERROR_MESSAGE = '.error-message'
    
    async def login(self, email: str, password: str) -> None:
        """Perform login"""
        await self.fill(self.EMAIL_INPUT, email)
        await self.fill(self.PASSWORD_INPUT, password)
        await self.click(self.LOGIN_BUTTON)
    
    async def verify_login_error(self) -> None:
        """Verify login error message"""
        await CustomAssertions.assert_element_visible(self.page, self.ERROR_MESSAGE)


async def example_login_test():
    """Example login test"""
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        page = await browser.new_page()
        
        login_page = LoginPage(page)
        
        # Navigate to login page
        await login_page.goto('https://example.com/login')
        
        # Generate test data
        test_user = DataGenerator.user_data(
            email='test@example.com',
            password='TestPassword123!'
        )
        
        # Perform login
        await login_page.login(test_user['email'], test_user['password'])
        await login_page.wait_for_url('**/dashboard')
        
        # Verify login success
        title = await login_page.get_title()
        CustomAssertions.assert_equals(title, 'Dashboard')
        
        print(f'✓ Login test passed! User: {test_user["email"]}')
        
        await browser.close()


if __name__ == '__main__':
    asyncio.run(example_login_test())
