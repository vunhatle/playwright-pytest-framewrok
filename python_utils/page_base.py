"""Base page class for Playwright automation"""
from typing import List, Optional
from playwright.async_api import Page, expect
from .logger import Logger


class BasePage:
    """Base class for all page objects"""
    
    def __init__(self, page: Page):
        """
        Initialize base page
        
        Args:
            page: Playwright page object
        """
        self.page = page
        self.logger = Logger()
    
    async def goto(self, url: str, **kwargs) -> None:
        """Navigate to URL"""
        self.logger.info(f'Navigating to {url}')
        await self.page.goto(url, **kwargs)
    
    async def click(self, selector: str) -> None:
        """Click element"""
        self.logger.info(f'Clicking element: {selector}')
        await self.page.click(selector)
    
    async def fill(self, selector: str, text: str) -> None:
        """Fill text input"""
        self.logger.info(f'Filling {selector} with text')
        await self.page.fill(selector, text)
    
    async def get_text(self, selector: str) -> str:
        """Get element text"""
        text = await self.page.text_content(selector)
        self.logger.info(f'Got text from {selector}: {text}')
        return text or ''
    
    async def get_all_text(self, selector: str) -> List[str]:
        """Get text from all matching elements"""
        texts = await self.page.locator(selector).all_text_contents()
        self.logger.info(f'Got {len(texts)} text elements from {selector}')
        return texts
    
    async def is_visible(self, selector: str) -> bool:
        """Check if element is visible"""
        visible = await self.page.locator(selector).is_visible()
        self.logger.info(f'Element {selector} visible: {visible}')
        return visible
    
    async def wait_for_element(self, selector: str, timeout: int = 30000) -> None:
        """Wait for element to be visible"""
        self.logger.info(f'Waiting for element: {selector}')
        await self.page.locator(selector).wait_for(timeout=timeout)
    
    async def wait_for_url(self, url: str, timeout: int = 30000) -> None:
        """Wait for URL to change"""
        self.logger.info(f'Waiting for URL: {url}')
        await self.page.wait_for_url(url, timeout=timeout)
    
    async def wait_for_network_idle(self, timeout: int = 30000) -> None:
        """Wait for network to be idle"""
        self.logger.info('Waiting for network idle')
        await self.page.wait_for_load_state('networkidle', timeout=timeout)
    
    async def get_element_count(self, selector: str) -> int:
        """Get count of elements matching selector"""
        count = await self.page.locator(selector).count()
        self.logger.info(f'Found {count} elements for {selector}')
        return count
    
    async def select_option(self, selector: str, value: str) -> None:
        """Select option from dropdown"""
        self.logger.info(f'Selecting {value} from {selector}')
        await self.page.select_option(selector, value)
    
    async def check_checkbox(self, selector: str) -> None:
        """Check checkbox"""
        self.logger.info(f'Checking checkbox: {selector}')
        await self.page.check(selector)
    
    async def uncheck_checkbox(self, selector: str) -> None:
        """Uncheck checkbox"""
        self.logger.info(f'Unchecking checkbox: {selector}')
        await self.page.uncheck(selector)
    
    async def press_key(self, key: str) -> None:
        """Press keyboard key"""
        self.logger.info(f'Pressing key: {key}')
        await self.page.keyboard.press(key)
    
    async def screenshot(self, path: str) -> None:
        """Take screenshot"""
        self.logger.info(f'Taking screenshot: {path}')
        await self.page.screenshot(path=path)
    
    async def get_attribute(self, selector: str, attribute: str) -> Optional[str]:
        """Get element attribute"""
        value = await self.page.get_attribute(selector, attribute)
        self.logger.info(f'Got attribute {attribute} from {selector}: {value}')
        return value
    
    async def get_title(self) -> str:
        """Get page title"""
        title = await self.page.title()
        self.logger.info(f'Page title: {title}')
        return title
    
    async def get_url(self) -> str:
        """Get current URL"""
        url = self.page.url
        self.logger.info(f'Current URL: {url}')
        return url
