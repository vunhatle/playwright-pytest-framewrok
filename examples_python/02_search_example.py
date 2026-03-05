"""Example: Search functionality testing"""
import asyncio
from playwright.async_api import async_playwright
from python_utils import BasePage, CustomAssertions
from python_utils.data_generators import DataGenerator


class SearchPage(BasePage):
    """Search page object"""
    
    SEARCH_INPUT = 'input[placeholder="Search..."]'
    SEARCH_BUTTON = 'button[aria-label="Search"]'
    RESULT_ITEMS = '.search-result'
    NO_RESULTS = '.no-results'
    RESULT_COUNT = '.result-count'
    
    async def search(self, query: str) -> None:
        """Perform search"""
        await self.fill(self.SEARCH_INPUT, query)
        await self.click(self.SEARCH_BUTTON)
        await self.wait_for_network_idle()
    
    async def get_result_count(self) -> int:
        """Get number of search results"""
        return await self.get_element_count(self.RESULT_ITEMS)
    
    async def get_result_titles(self) -> list:
        """Get all result titles"""
        return await self.get_all_text(self.RESULT_ITEMS)


async def example_search_test():
    """Example search test"""
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        page = await browser.new_page()
        
        search_page = SearchPage(page)
        
        # Navigate to search page
        await search_page.goto('https://example.com/search')
        
        # Generate search queries
        queries = DataGenerator.search_queries(count=3)
        
        for query in queries:
            print(f'Searching for: {query}')
            await search_page.search(query)
            
            # Get results
            result_count = await search_page.get_result_count()
            print(f'Found {result_count} results')
            
            # Verify results
            CustomAssertions.assert_true(result_count > 0, f'No results for {query}')
            
            # Get titles
            titles = await search_page.get_result_titles()
            print(f'Results: {titles[:3]}...')  # Print first 3
        
        print('✓ Search test completed!')
        
        await browser.close()


if __name__ == '__main__':
    asyncio.run(example_search_test())
