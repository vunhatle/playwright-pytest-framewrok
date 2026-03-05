"""Helper functions for Playwright automation"""
import asyncio
import random
import string
import time
from typing import TypeVar, Callable, Any, Optional
from functools import wraps

T = TypeVar('T')


async def delay(ms: int) -> None:
    """Wait for specified duration in milliseconds"""
    await asyncio.sleep(ms / 1000)


async def retry(
    fn: Callable,
    max_retries: int = 3,
    delay_ms: int = 1000,
    backoff_multiplier: float = 2.0
) -> Any:
    """
    Retry a function with exponential backoff
    
    Args:
        fn: Async function to retry
        max_retries: Maximum number of retry attempts
        delay_ms: Initial delay in milliseconds
        backoff_multiplier: Multiplier for delay on each retry
    
    Returns:
        Result from function execution
    
    Raises:
        Exception: Last exception if all retries fail
    """
    last_error = None
    
    for attempt in range(1, max_retries + 1):
        try:
            return await fn()
        except Exception as e:
            last_error = e
            if attempt < max_retries:
                backoff_delay = delay_ms * (backoff_multiplier ** (attempt - 1))
                await asyncio.sleep(backoff_delay / 1000)
    
    raise last_error or Exception('Max retries exceeded')


def retry_sync(
    fn: Callable,
    max_retries: int = 3,
    delay_ms: int = 1000,
    backoff_multiplier: float = 2.0
) -> Any:
    """Synchronous version of retry"""
    last_error = None
    
    for attempt in range(1, max_retries + 1):
        try:
            return fn()
        except Exception as e:
            last_error = e
            if attempt < max_retries:
                backoff_delay = delay_ms * (backoff_multiplier ** (attempt - 1))
                time.sleep(backoff_delay / 1000)
    
    raise last_error or Exception('Max retries exceeded')


def generate_random_string(length: int = 10, lowercase: bool = True, 
                          uppercase: bool = True, digits: bool = True) -> str:
    """
    Generate random string
    
    Args:
        length: Length of generated string
        lowercase: Include lowercase letters
        uppercase: Include uppercase letters
        digits: Include digits
    
    Returns:
        Random string
    """
    chars = ''
    if lowercase:
        chars += string.ascii_lowercase
    if uppercase:
        chars += string.ascii_uppercase
    if digits:
        chars += string.digits
    
    return ''.join(random.choice(chars) for _ in range(length))


def generate_random_email(domain: str = 'example.com') -> str:
    """Generate random email address"""
    username = f'testuser-{generate_random_string(8)}'
    return f'{username}@{domain}'


def generate_random_phone(country_code: str = '+1', length: int = 10) -> str:
    """
    Generate random phone number
    
    Args:
        country_code: Country code prefix
        length: Length of phone number digits
    
    Returns:
        Random phone number
    """
    digits = ''.join(random.choice(string.digits) for _ in range(length))
    return f'{country_code}{digits}'


def generate_random_password(length: int = 12, 
                            include_special: bool = True) -> str:
    """
    Generate random password
    
    Args:
        length: Password length
        include_special: Include special characters
    
    Returns:
        Random password
    """
    chars = string.ascii_letters + string.digits
    if include_special:
        chars += '!@#$%^&*'
    
    password = [
        random.choice(string.ascii_uppercase),
        random.choice(string.ascii_lowercase),
        random.choice(string.digits),
    ]
    
    if include_special:
        password.append(random.choice('!@#$%^&*'))
    
    password.extend(
        random.choice(chars) for _ in range(length - len(password))
    )
    random.shuffle(password)
    
    return ''.join(password)


def wait_until(
    condition: Callable[[], bool],
    timeout_seconds: float = 10,
    poll_interval_ms: int = 500,
    error_message: str = 'Timeout waiting for condition'
) -> bool:
    """
    Wait until condition is true
    
    Args:
        condition: Callable that returns boolean
        timeout_seconds: Maximum wait time
        poll_interval_ms: Check interval in milliseconds
        error_message: Error message if timeout
    
    Returns:
        True if condition met within timeout
    
    Raises:
        TimeoutError: If condition not met within timeout
    """
    start_time = time.time()
    
    while time.time() - start_time < timeout_seconds:
        if condition():
            return True
        time.sleep(poll_interval_ms / 1000)
    
    raise TimeoutError(error_message)
