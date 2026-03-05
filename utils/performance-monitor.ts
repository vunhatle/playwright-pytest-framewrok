import { logger } from './logger';

export interface PerformanceMetrics {
  testName: string;
  duration: number; // milliseconds
  timestamp: string;
  slow: boolean;
  thresholdMs: number;
}

export interface PerformanceReport {
  totalTests: number;
  totalDuration: number;
  avgDuration: number;
  slowTests: PerformanceMetrics[];
  fastestTest: PerformanceMetrics | null;
  slowestTest: PerformanceMetrics | null;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics[] = [];
  private slowThreshold: number = 30000; // 30 seconds default

  private constructor() {}

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Record test execution time
   */
  recordTestDuration(testName: string, duration: number, thresholdMs?: number): void {
    const threshold = thresholdMs || this.slowThreshold;
    const slow = duration > threshold;

    const metric: PerformanceMetrics = {
      testName,
      duration,
      timestamp: new Date().toISOString(),
      slow,
      thresholdMs: threshold,
    };

    this.metrics.push(metric);

    if (slow) {
      logger.warn(`Slow test detected: ${testName}`, {
        duration: `${duration}ms`,
        threshold: `${threshold}ms`,
      });
    } else {
      logger.debug(`Test execution time`, { testName, duration: `${duration}ms` });
    }
  }

  /**
   * Record page load time
   */
  recordPageLoadTime(pageUrl: string, loadTime: number): void {
    logger.info(`Page loaded: ${pageUrl}`, { loadTime: `${loadTime}ms` });
  }

  /**
   * Record API response time
   */
  recordApiResponseTime(endpoint: string, method: string, responseTime: number, statusCode: number): void {
    const slow = responseTime > 5000; // 5 seconds
    
    logger.info(`API request completed: ${method} ${endpoint}`, {
      responseTime: `${responseTime}ms`,
      statusCode,
      slow,
    });
  }

  /**
   * Set slow test threshold
   */
  setSlowThreshold(thresholdMs: number): void {
    this.slowThreshold = thresholdMs;
    logger.info(`Performance threshold updated`, { thresholdMs });
  }

  /**
   * Get performance report
   */
  getReport(): PerformanceReport {
    const sortedMetrics = [...this.metrics].sort((a, b) => a.duration - b.duration);
    const totalDuration = this.metrics.reduce((sum, m) => sum + m.duration, 0);

    return {
      totalTests: this.metrics.length,
      totalDuration,
      avgDuration: this.metrics.length > 0 ? totalDuration / this.metrics.length : 0,
      slowTests: this.metrics.filter(m => m.slow),
      fastestTest: sortedMetrics[0] || null,
      slowestTest: sortedMetrics[sortedMetrics.length - 1] || null,
    };
  }

  /**
   * Get slow tests
   */
  getSlowTests(limit?: number): PerformanceMetrics[] {
    const sorted = [...this.metrics]
      .filter(m => m.slow)
      .sort((a, b) => b.duration - a.duration);
    
    return limit ? sorted.slice(0, limit) : sorted;
  }

  /**
   * Get tests by duration range
   */
  getTestsByDurationRange(minMs: number, maxMs: number): PerformanceMetrics[] {
    return this.metrics.filter(m => m.duration >= minMs && m.duration <= maxMs);
  }

  /**
   * Clear metrics
   */
  clear(): void {
    this.metrics = [];
  }

  /**
   * Export report as JSON
   */
  exportAsJson(): string {
    return JSON.stringify(this.getReport(), null, 2);
  }

  /**
   * Generate performance summary
   */
  generateSummary(): string {
    const report = this.getReport();
    let summary = '\n=== PERFORMANCE REPORT ===\n';
    summary += `Total Tests: ${report.totalTests}\n`;
    summary += `Total Duration: ${report.totalDuration}ms\n`;
    summary += `Average Duration: ${Math.round(report.avgDuration)}ms\n`;
    summary += `Slow Tests: ${report.slowTests.length}\n`;
    
    if (report.fastestTest) {
      summary += `Fastest: ${report.fastestTest.testName} (${report.fastestTest.duration}ms)\n`;
    }
    
    if (report.slowestTest) {
      summary += `Slowest: ${report.slowestTest.testName} (${report.slowestTest.duration}ms)\n`;
    }

    if (report.slowTests.length > 0) {
      summary += '\nSlow Tests:\n';
      report.slowTests.forEach(test => {
        summary += `  - ${test.testName}: ${test.duration}ms\n`;
      });
    }

    summary += '========================\n';
    return summary;
  }
}

export const performanceMonitor = PerformanceMonitor.getInstance();
