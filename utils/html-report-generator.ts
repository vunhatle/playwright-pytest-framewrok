import fs from 'fs';
import path from 'path';
import { logger } from './logger';

/**
 * Advanced HTML Report Generator
 */

export interface ReportConfig {
  title: string;
  projectName: string;
  testDate: string;
  environment: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  duration: number;
  logs: any[];
  performanceData?: any;
}

export class HtmlReportGenerator {
  private config: ReportConfig;
  private outputPath: string;

  constructor(config: ReportConfig) {
    this.config = config;
    this.outputPath = path.join(process.cwd(), 'test-results', 'report.html');
  }

  /**
   * Generate comprehensive HTML report
   */
  generate(): void {
    const html = this.generateHtml();
    fs.writeFileSync(this.outputPath, html, 'utf-8');
    logger.info(`HTML report generated: ${this.outputPath}`);
  }

  private generateHtml(): string {
    const passRate = this.config.totalTests > 0 
      ? ((this.config.passedTests / this.config.totalTests) * 100).toFixed(2)
      : 0;

    const statusClass = this.config.failedTests === 0 ? 'success' : 'failure';
    const statusIcon = this.config.failedTests === 0 ? '✓' : '✗';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.config.title}</title>
    <style>
        ${this.getStyles()}
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <header class="header">
            <div class="header-content">
                <h1>${this.config.projectName}</h1>
                <p class="subtitle">Automated Test Report</p>
            </div>
            <div class="header-status ${statusClass}">
                <span class="status-icon">${statusIcon}</span>
                <span class="status-text">${this.config.failedTests === 0 ? 'All Tests Passed' : 'Some Tests Failed'}</span>
            </div>
        </header>

        <!-- Summary Cards -->
        <section class="summary">
            <div class="card">
                <div class="card-title">Test Results</div>
                <div class="card-content">
                    <div class="stat">
                        <div class="stat-value">${this.config.totalTests}</div>
                        <div class="stat-label">Total Tests</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value passed">${this.config.passedTests}</div>
                        <div class="stat-label">Passed</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value failed">${this.config.failedTests}</div>
                        <div class="stat-label">Failed</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value skipped">${this.config.skippedTests}</div>
                        <div class="stat-label">Skipped</div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-title">Performance</div>
                <div class="card-content">
                    <div class="stat">
                        <div class="stat-value">${passRate}%</div>
                        <div class="stat-label">Pass Rate</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${(this.config.duration / 1000).toFixed(2)}s</div>
                        <div class="stat-label">Total Duration</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${new Date(this.config.testDate).toLocaleDateString()}</div>
                        <div class="stat-label">Test Date</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${this.config.environment}</div>
                        <div class="stat-label">Environment</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Progress Bar -->
        <section class="progress-section">
            <div class="progress-title">Test Execution Summary</div>
            <div class="progress-bar-container">
                ${this.generateProgressBars()}
            </div>
        </section>

        <!-- Detailed Results -->
        <section class="details">
            <div class="card">
                <div class="card-title">Test Execution Details</div>
                <div class="card-content">
                    <table class="results-table">
                        <thead>
                            <tr>
                                <th>Metric</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Project</td>
                                <td>${this.config.projectName}</td>
                            </tr>
                            <tr>
                                <td>Environment</td>
                                <td>${this.config.environment}</td>
                            </tr>
                            <tr>
                                <td>Test Date</td>
                                <td>${new Date(this.config.testDate).toLocaleString()}</td>
                            </tr>
                            <tr>
                                <td>Total Tests</td>
                                <td>${this.config.totalTests}</td>
                            </tr>
                            <tr>
                                <td>Passed</td>
                                <td class="passed">${this.config.passedTests}</td>
                            </tr>
                            <tr>
                                <td>Failed</td>
                                <td class="failed">${this.config.failedTests}</td>
                            </tr>
                            <tr>
                                <td>Skipped</td>
                                <td class="skipped">${this.config.skippedTests}</td>
                            </tr>
                            <tr>
                                <td>Duration</td>
                                <td>${this.formatDuration(this.config.duration)}</td>
                            </tr>
                            <tr>
                                <td>Pass Rate</td>
                                <td>${passRate}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Performance Chart -->
        ${this.config.performanceData ? this.generatePerformanceSection() : ''}

        <!-- Log Summary -->
        <section class="logs">
            <div class="card">
                <div class="card-title">Recent Logs</div>
                <div class="card-content">
                    <div class="logs-container">
                        ${this.generateLogsSummary()}
                    </div>
                </div>
            </div>
        </section>

        <!-- Footer -->
        <footer class="footer">
            <p>Generated by Playwright Automation Framework</p>
            <p>Report generated: ${new Date().toLocaleString()}</p>
        </footer>
    </div>
</body>
</html>`;
  }

  private getStyles(): string {
    return `
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #333;
    line-height: 1.6;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

.header {
    background: white;
    padding: 30px;
    border-radius: 8px;
    margin-bottom: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-content h1 {
    font-size: 28px;
    margin-bottom: 5px;
    color: #333;
}

.header-content .subtitle {
    color: #666;
    font-size: 14px;
}

.header-status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    font-size: 18px;
    font-weight: bold;
    padding: 20px;
    border-radius: 8px;
}

.header-status.success {
    background: #d4edda;
    color: #155724;
}

.header-status.failure {
    background: #f8d7da;
    color: #721c24;
}

.status-icon {
    font-size: 32px;
}

.summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 20px;
    color: #333;
    border-bottom: 2px solid #667eea;
    padding-bottom: 10px;
}

.card-content {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 20px;
}

.stat {
    text-align: center;
}

.stat-value {
    font-size: 32px;
    font-weight: bold;
    color: #667eea;
    margin-bottom: 5px;
}

.stat-value.passed {
    color: #28a745;
}

.stat-value.failed {
    color: #dc3545;
}

.stat-value.skipped {
    color: #ffc107;
}

.stat-label {
    font-size: 12px;
    color: #666;
    text-transform: uppercase;
}

.progress-section {
    background: white;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 30px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.progress-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 20px;
    color: #333;
}

.progress-bar-container {
    display: flex;
    gap: 10px;
    align-items: flex-end;
    height: 60px;
}

.progress-bar {
    flex: 1;
    background: #e9ecef;
    border-radius: 4px;
    position: relative;
    overflow: hidden;
}

.progress-bar-fill {
    height: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 12px;
    transition: all 0.3s ease;
}

.progress-bar-fill.passed {
    background: #28a745;
}

.progress-bar-fill.failed {
    background: #dc3545;
}

.progress-bar-fill.skipped {
    background: #ffc107;
}

.details {
    margin-bottom: 30px;
}

.results-table {
    width: 100%;
    border-collapse: collapse;
}

.results-table thead {
    background: #f8f9fa;
}

.results-table th,
.results-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #dee2e6;
}

.results-table th {
    font-weight: bold;
    color: #333;
}

.results-table tbody tr:hover {
    background: #f8f9fa;
}

.results-table .passed {
    color: #28a745;
    font-weight: bold;
}

.results-table .failed {
    color: #dc3545;
    font-weight: bold;
}

.results-table .skipped {
    color: #ffc107;
    font-weight: bold;
}

.logs {
    margin-bottom: 30px;
}

.logs-container {
    max-height: 400px;
    overflow-y: auto;
    background: #f8f9fa;
    padding: 15px;
    border-radius: 4px;
    font-family: 'Courier New', monospace;
    font-size: 12px;
}

.log-entry {
    padding: 5px 0;
    border-bottom: 1px solid #e9ecef;
}

.log-entry:last-child {
    border-bottom: none;
}

.log-timestamp {
    color: #999;
}

.log-level-info {
    color: #0066cc;
}

.log-level-warn {
    color: #ff9900;
}

.log-level-error {
    color: #cc0000;
}

.footer {
    background: white;
    padding: 20px;
    border-radius: 8px;
    text-align: center;
    color: #666;
    font-size: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.footer p {
    margin: 5px 0;
}

@media (max-width: 768px) {
    .header {
        flex-direction: column;
        text-align: center;
        gap: 20px;
    }

    .summary {
        grid-template-columns: 1fr;
    }

    .card-content {
        grid-template-columns: repeat(2, 1fr);
    }
}`;
  }

  private generateProgressBars(): string {
    const total = this.config.totalTests || 1;
    const passedPercent = (this.config.passedTests / total) * 100;
    const failedPercent = (this.config.failedTests / total) * 100;
    const skippedPercent = (this.config.skippedTests / total) * 100;

    return `
        <div class="progress-bar">
            <div class="progress-bar-fill passed" style="width: ${passedPercent}%">
                ${passedPercent > 5 ? Math.round(passedPercent) + '%' : ''}
            </div>
        </div>
        <div class="progress-bar">
            <div class="progress-bar-fill failed" style="width: ${failedPercent}%">
                ${failedPercent > 5 ? Math.round(failedPercent) + '%' : ''}
            </div>
        </div>
        <div class="progress-bar">
            <div class="progress-bar-fill skipped" style="width: ${skippedPercent}%">
                ${skippedPercent > 5 ? Math.round(skippedPercent) + '%' : ''}
            </div>
        </div>`;
  }

  private generatePerformanceSection(): string {
    return `
        <section class="details">
            <div class="card">
                <div class="card-title">Performance Metrics</div>
                <div class="card-content">
                    <p>Performance data available in detailed logs</p>
                </div>
            </div>
        </section>`;
  }

  private generateLogsSummary(): string {
    if (!this.config.logs || this.config.logs.length === 0) {
      return '<p>No logs available</p>';
    }

    return this.config.logs
      .slice(-50) // Show last 50 logs
      .map(log => `
        <div class="log-entry">
            <span class="log-timestamp">[${log.timestamp}]</span>
            <span class="log-level-${log.level?.toLowerCase()}">[${log.level}]</span>
            <span>${log.message}</span>
        </div>`)
      .join('');
  }

  private formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  getOutputPath(): string {
    return this.outputPath;
  }
}
