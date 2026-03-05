/**
 * Test decorators and tags for organizing tests
 */

export enum TestTag {
  SMOKE = '@smoke',
  REGRESSION = '@regression',
  CRITICAL = '@critical',
  SLOW = '@slow',
  INTEGRATION = '@integration',
  E2E = '@e2e',
  ACCESSIBILITY = '@accessibility',
  PERFORMANCE = '@performance',
  MANUAL = '@manual',
  SKIP = '@skip',
}

export interface TestMetadata {
  tags: TestTag[];
  description?: string;
  timeout?: number;
  retries?: number;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  owner?: string;
  jiraId?: string;
  relatedTests?: string[];
}

const testMetadata = new Map<string, TestMetadata>();

/**
 * Decorator to add tags and metadata to tests
 */
export function testCase(metadata: TestMetadata) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    testMetadata.set(`${target.name}.${propertyKey}`, metadata);
    return descriptor;
  };
}

/**
 * Get test metadata
 */
export function getTestMetadata(testName: string): TestMetadata | undefined {
  return testMetadata.get(testName);
}

/**
 * Get tests by tag
 */
export function getTestsByTag(tag: TestTag): string[] {
  const tests: string[] = [];
  testMetadata.forEach((metadata, testName) => {
    if (metadata.tags.includes(tag)) {
      tests.push(testName);
    }
  });
  return tests;
}

/**
 * Filter tests by tags (for running specific test suites)
 */
export function filterTestsByTags(tags: TestTag[]): string[] {
  const tests: string[] = [];
  testMetadata.forEach((metadata, testName) => {
    const hasAllTags = tags.every(tag => metadata.tags.includes(tag));
    if (hasAllTags) {
      tests.push(testName);
    }
  });
  return tests;
}

/**
 * Get test count by tag
 */
export function getTestCountByTag(tag: TestTag): number {
  return getTestsByTag(tag).length;
}

/**
 * Get all available tags
 */
export function getAllTags(): TestTag[] {
  const tags = new Set<TestTag>();
  testMetadata.forEach(metadata => {
    metadata.tags.forEach(tag => tags.add(tag));
  });
  return Array.from(tags);
}

/**
 * Generate tag filter regex for Playwright
 */
export function generateTagFilter(tags: TestTag[]): RegExp {
  const tagPatterns = tags.map(tag => tag.replace('@', ''));
  return new RegExp(`@(${tagPatterns.join('|')})`, 'g');
}

/**
 * Helper to check if test should run based on tags
 */
export function shouldRunTest(testTags: TestTag[], runTags?: TestTag[]): boolean {
  if (!runTags || runTags.length === 0) {
    return true;
  }
  
  // If SKIP tag is present, always skip
  if (testTags.includes(TestTag.SKIP)) {
    return false;
  }

  // If run tags specified, test must have at least one matching tag
  return testTags.some(tag => runTags.includes(tag));
}
