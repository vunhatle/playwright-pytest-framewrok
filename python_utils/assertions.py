"""Custom assertions for Playwright automation"""
from typing import List, Any, Optional
from playwright.async_api import Page, expect


class CustomAssertions:
    """Custom assertion helpers"""
    
    @staticmethod
    async def assert_element_visible(page: Page, selector: str) -> None:
        """Assert element is visible"""
        await expect(page.locator(selector)).to_be_visible()
    
    @staticmethod
    async def assert_element_hidden(page: Page, selector: str) -> None:
        """Assert element is hidden"""
        await expect(page.locator(selector)).to_be_hidden()
    
    @staticmethod
    async def assert_element_enabled(page: Page, selector: str) -> None:
        """Assert element is enabled"""
        await expect(page.locator(selector)).to_be_enabled()
    
    @staticmethod
    async def assert_element_disabled(page: Page, selector: str) -> None:
        """Assert element is disabled"""
        await expect(page.locator(selector)).to_be_disabled()
    
    @staticmethod
    async def assert_text_content(page: Page, selector: str, text: str) -> None:
        """Assert element contains text"""
        await expect(page.locator(selector)).to_contain_text(text)
    
    @staticmethod
    async def assert_text_equals(page: Page, selector: str, text: str) -> None:
        """Assert element text equals"""
        await expect(page.locator(selector)).to_have_text(text)
    
    @staticmethod
    async def assert_element_count(page: Page, selector: str, count: int) -> None:
        """Assert element count"""
        await expect(page.locator(selector)).to_have_count(count)
    
    @staticmethod
    async def assert_has_attribute(page: Page, selector: str, 
                                   attribute: str, value: Optional[str] = None) -> None:
        """Assert element has attribute"""
        if value:
            await expect(page.locator(selector)).to_have_attribute(attribute, value)
        else:
            locator = page.locator(selector)
            assert await locator.get_attribute(attribute) is not None
    
    @staticmethod
    async def assert_has_class(page: Page, selector: str, class_name: str) -> None:
        """Assert element has class"""
        await expect(page.locator(selector)).to_have_class(class_name)
    
    @staticmethod
    async def assert_url_contains(page: Page, substring: str) -> None:
        """Assert URL contains substring"""
        await expect(page).to_have_url(f'.*{substring}.*', use_js=False)
    
    @staticmethod
    async def assert_title_contains(page: Page, text: str) -> None:
        """Assert page title contains text"""
        await expect(page).to_have_title(f'.*{text}.*', use_js=False)
    
    @staticmethod
    async def assert_list_contains(items: List[Any], value: Any) -> None:
        """Assert list contains value"""
        assert value in items, f'Expected {value} to be in {items}'
    
    @staticmethod
    async def assert_list_not_contains(items: List[Any], value: Any) -> None:
        """Assert list does not contain value"""
        assert value not in items, f'Expected {value} NOT to be in {items}'
    
    @staticmethod
    def assert_equals(actual: Any, expected: Any, message: str = '') -> None:
        """Assert equals"""
        assert actual == expected, f'{message} Expected {expected}, got {actual}'
    
    @staticmethod
    def assert_not_equals(actual: Any, expected: Any, message: str = '') -> None:
        """Assert not equals"""
        assert actual != expected, f'{message} Expected not to equal {expected}, got {actual}'
    
    @staticmethod
    def assert_true(condition: bool, message: str = '') -> None:
        """Assert true"""
        assert condition, f'{message} Expected True but got False'
    
    @staticmethod
    def assert_false(condition: bool, message: str = '') -> None:
        """Assert false"""
        assert not condition, f'{message} Expected False but got True'
