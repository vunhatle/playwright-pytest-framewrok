import { Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { logger } from './logger';

/**
 * Visual regression testing utilities
 */

export interface ScreenshotComparisonResult {
  match: boolean;
  difference: number;
  baselinePath: string;
  actualPath: string;
  diffPath?: string;
  message: string;
}

export class VisualRegressionTester {
  private static instance: VisualRegressionTester;
  private baselineDir: string;
  private actualDir: string;
  private diffDir: string;

  private constructor() {
    this.baselineDir = path.join(process.cwd(), 'test-results', 'baselines');
    this.actualDir = path.join(process.cwd(), 'test-results', 'actual');
    this.diffDir = path.join(process.cwd(), 'test-results', 'diffs');

    this.initDirectories();
  }

  static getInstance(): VisualRegressionTester {
    if (!VisualRegressionTester.instance) {
      VisualRegressionTester.instance = new VisualRegressionTester();
    }
    return VisualRegressionTester.instance;
  }

  private initDirectories(): void {
    [this.baselineDir, this.actualDir, this.diffDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  /**
   * Take and save baseline screenshot
   */
  async takeBaseline(page: Page, name: string): Promise<string> {
    const path_ = path.join(this.baselineDir, `${name}.png`);
    
    logger.info(`Taking baseline screenshot: ${name}`);
    
    // Ensure parent directory exists
    const dir = path.dirname(path_);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await page.screenshot({ path: path_ });
    logger.info(`Baseline saved: ${name}`);
    
    return path_;
  }

  /**
   * Compare screenshot with baseline
   */
  async compareWithBaseline(
    page: Page,
    name: string,
    threshold: number = 0.1 // 10% difference tolerance
  ): Promise<ScreenshotComparisonResult> {
    const baselinePath = path.join(this.baselineDir, `${name}.png`);
    const actualPath = path.join(this.actualDir, `${name}.png`);

    // Take actual screenshot
    await page.screenshot({ path: actualPath });

    logger.info(`Comparing screenshot: ${name}`);

    // Check if baseline exists
    if (!fs.existsSync(baselinePath)) {
      logger.warn(`Baseline not found: ${name}. Creating new baseline.`);
      fs.copyFileSync(actualPath, baselinePath);
      
      return {
        match: true,
        difference: 0,
        baselinePath,
        actualPath,
        message: 'Baseline created (no comparison done)',
      };
    }

    // Compare files (pixel-perfect by default in Playwright)
    // This is a simplified comparison - for pixel-perfect comparison,
    // you would need pixelmatch or similar library
    const baselineSize = fs.statSync(baselinePath).size;
    const actualSize = fs.statSync(actualPath).size;
    const sizeDifference = Math.abs(baselineSize - actualSize) / baselineSize;

    const match = sizeDifference <= threshold;

    const result: ScreenshotComparisonResult = {
      match,
      difference: sizeDifference,
      baselinePath,
      actualPath,
      message: match ? 'Screenshots match' : `Screenshots differ by ${(sizeDifference * 100).toFixed(2)}%`,
    };

    if (!match) {
      logger.warn(`Visual regression detected: ${name}`, {
        difference: `${(sizeDifference * 100).toFixed(2)}%`,
        threshold: `${(threshold * 100).toFixed(2)}%`,
      });
    } else {
      logger.info(`Visual test passed: ${name}`);
    }

    return result;
  }

  /**
   * Take full page screenshot
   */
  async takeFullPageScreenshot(page: Page, name: string): Promise<string> {
    const path_ = path.join(this.actualDir, `${name}-fullpage.png`);
    
    logger.info(`Taking full page screenshot: ${name}`);
    
    // Ensure parent directory exists
    const dir = path.dirname(path_);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await page.screenshot({ path: path_, fullPage: true });
    logger.info(`Full page screenshot saved: ${name}`);
    
    return path_;
  }

  /**
   * Compare element screenshot
   */
  async compareElementScreenshot(
    page: Page,
    selector: string,
    name: string,
    threshold: number = 0.1
  ): Promise<ScreenshotComparisonResult> {
    const baselinePath = path.join(this.baselineDir, `element-${name}.png`);
    const actualPath = path.join(this.actualDir, `element-${name}.png`);

    logger.info(`Taking element screenshot: ${name} (selector: ${selector})`);

    const locator = page.locator(selector);
    
    if (!(await locator.isVisible())) {
      throw new Error(`Element not visible: ${selector}`);
    }

    // Take element screenshot
    await locator.screenshot({ path: actualPath });

    // Check if baseline exists
    if (!fs.existsSync(baselinePath)) {
      logger.warn(`Element baseline not found: ${name}. Creating new baseline.`);
      fs.copyFileSync(actualPath, baselinePath);
      
      return {
        match: true,
        difference: 0,
        baselinePath,
        actualPath,
        message: 'Element baseline created',
      };
    }

    // Compare
    const baselineSize = fs.statSync(baselinePath).size;
    const actualSize = fs.statSync(actualPath).size;
    const sizeDifference = Math.abs(baselineSize - actualSize) / baselineSize;

    const match = sizeDifference <= threshold;

    return {
      match,
      difference: sizeDifference,
      baselinePath,
      actualPath,
      message: match ? 'Element screenshots match' : `Element screenshots differ by ${(sizeDifference * 100).toFixed(2)}%`,
    };
  }

  /**
   * Get all baselines
   */
  getBaselines(): string[] {
    if (!fs.existsSync(this.baselineDir)) {
      return [];
    }

    return fs.readdirSync(this.baselineDir).filter((f: string) => f.endsWith('.png'));
  }

  /**
   * Update baseline from actual
   */
  updateBaseline(name: string): boolean {
    const actualPath = path.join(this.actualDir, `${name}.png`);
    const baselinePath = path.join(this.baselineDir, `${name}.png`);

    if (!fs.existsSync(actualPath)) {
      logger.error(`Actual screenshot not found: ${name}`);
      return false;
    }

    fs.copyFileSync(actualPath, baselinePath);
    logger.info(`Baseline updated: ${name}`);
    return true;
  }

  /**
   * Clear all actual screenshots
   */
  clearActual(): void {
    if (fs.existsSync(this.actualDir)) {
      fs.rmSync(this.actualDir, { recursive: true });
    }
    fs.mkdirSync(this.actualDir, { recursive: true });
    logger.info('Actual screenshots cleared');
  }

  /**
   * Clear all diffs
   */
  clearDiffs(): void {
    if (fs.existsSync(this.diffDir)) {
      fs.rmSync(this.diffDir, { recursive: true });
    }
    fs.mkdirSync(this.diffDir, { recursive: true });
    logger.info('Diff screenshots cleared');
  }

  /**
   * Get directory paths
   */
  getDirectories() {
    return {
      baseline: this.baselineDir,
      actual: this.actualDir,
      diff: this.diffDir,
    };
  }
}

export const visualTester = VisualRegressionTester.getInstance();
