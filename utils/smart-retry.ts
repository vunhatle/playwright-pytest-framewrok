/**
 * Smart Retry Utility with exponential backoff
 * Helps handle flaky tests with intelligent retry strategies
 */

export interface RetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffMultiplier?: number;
  shouldRetry?: (error: Error) => boolean;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  initialDelayMs: 500,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
  shouldRetry: () => true,
};

/**
 * Execute function with smart retry logic
 * @param fn Function to retry
 * @param options Retry options
 * @returns Result of successful execution
 */
export async function smartRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= (config.maxRetries || 0); attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Check if we should retry
      if (!config.shouldRetry?.(lastError)) {
        throw lastError;
      }

      // Don't delay after last attempt
      if (attempt === config.maxRetries) {
        throw lastError;
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(
        (config.initialDelayMs || 500) * Math.pow(config.backoffMultiplier || 2, attempt),
        config.maxDelayMs || 10000
      );

      console.log(
        `⏳ Retry attempt ${attempt + 1}/${config.maxRetries} after ${delay}ms. Error: ${lastError.message}`
      );

      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Retry only on specific error types
 */
export async function retryOnError<T>(
  fn: () => Promise<T>,
  errorTypes: (typeof Error)[],
  options: RetryOptions = {}
): Promise<T> {
  return smartRetry(fn, {
    ...options,
    shouldRetry: (error) => {
      return errorTypes.some((type) => error instanceof type);
    },
  });
}

/**
 * Retry with timeout
 */
export async function retryWithTimeout<T>(
  fn: () => Promise<T>,
  timeoutMs: number,
  options: RetryOptions = {}
): Promise<T> {
  return smartRetry(
    async () => {
      return Promise.race([
        fn(),
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs)
        ),
      ]);
    },
    options
  );
}

/**
 * Example usage with Playwright
 * 
 * // Retry navigation if network is unstable
 * await smartRetry(
 *   () => page.goto('https://example.com'),
 *   {
 *     maxRetries: 3,
 *     initialDelayMs: 1000,
 *     shouldRetry: (error) => error.message.includes('net::ERR')
 *   }
 * );
 */
