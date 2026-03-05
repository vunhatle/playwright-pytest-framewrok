"""Example: Form filling and validation"""
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, CustomAssertions
from python_utils.data_generators import DataGenerator


class RegistrationPage(BasePage):
    """Registration form page object"""
    
    FIRST_NAME_INPUT = 'input[name="firstName"]'
    LAST_NAME_INPUT = 'input[name="lastName"]'
    EMAIL_INPUT = 'input[name="email"]'
    PHONE_INPUT = 'input[name="phone"]'
    PASSWORD_INPUT = 'input[name="password"]'
    CONFIRM_PASSWORD_INPUT = 'input[name="confirmPassword"]'
    TERMS_CHECKBOX = 'input[type="checkbox"]'
    REGISTER_BUTTON = 'button[type="submit"]'
    SUCCESS_MESSAGE = '.success-message'
    ERROR_FIELD = '.error-field'
    
    async def fill_registration_form(self, user_data: dict) -> None:
        """Fill registration form"""
        await self.fill(self.FIRST_NAME_INPUT, user_data['firstName'])
        await self.fill(self.LAST_NAME_INPUT, user_data['lastName'])
        await self.fill(self.EMAIL_INPUT, user_data['email'])
        await self.fill(self.PHONE_INPUT, user_data['phone'])
        await self.fill(self.PASSWORD_INPUT, user_data['password'])
        await self.fill(self.CONFIRM_PASSWORD_INPUT, user_data['password'])
    
    async def accept_terms(self) -> None:
        """Accept terms and conditions"""
        await self.check_checkbox(self.TERMS_CHECKBOX)
    
    async def submit_form(self) -> None:
        """Submit registration form"""
        await self.click(self.REGISTER_BUTTON)


async def example_form_test():
    """Example form registration test"""
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        page = await browser.new_page()
        
        registration_page = RegistrationPage(page)
        
        # Navigate to registration page
        await registration_page.goto('https://example.com/register')
        
        # Generate user data
        user_data = DataGenerator.user_data()
        
        print(f'Registering user: {user_data["email"]}')
        
        # Fill form
        await registration_page.fill_registration_form(user_data)
        
        # Accept terms
        await registration_page.accept_terms()
        
        # Verify form is filled
        email_value = await registration_page.get_attribute(
            registration_page.EMAIL_INPUT,
            'value'
        )
        CustomAssertions.assert_equals(email_value, user_data['email'])
        
        # Submit form
        await registration_page.submit_form()
        
        # Wait and verify success
        await registration_page.wait_for_element(registration_page.SUCCESS_MESSAGE)
        await CustomAssertions.assert_element_visible(
            page,
            registration_page.SUCCESS_MESSAGE
        )
        
        print(f'✓ Registration successful! User: {user_data["email"]}')
        
        # Take screenshot
        await registration_page.screenshot('registration_success.png')
        
        await browser.close()


if __name__ == '__main__':
    asyncio.run(example_form_test())
