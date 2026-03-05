import { logger } from './logger';

/**
 * BDD-style test step execution tracker
 */

export enum StepStatus {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
  PENDING = 'PENDING',
}

export interface TestStep {
  keyword: string; // Given, When, Then, And, But
  description: string;
  status: StepStatus;
  duration: number;
  error?: Error;
  timestamp: string;
  attachments?: string[];
}

export interface ScenarioReport {
  scenarioName: string;
  totalSteps: number;
  passedSteps: number;
  failedSteps: number;
  skippedSteps: number;
  totalDuration: number;
  steps: TestStep[];
  status: StepStatus;
  startTime: string;
  endTime: string;
}

export class BddStepRunner {
  private static instance: BddStepRunner;
  private currentScenario: ScenarioReport | null = null;
  private allScenarios: ScenarioReport[] = [];

  private constructor() {}

  static getInstance(): BddStepRunner {
    if (!BddStepRunner.instance) {
      BddStepRunner.instance = new BddStepRunner();
    }
    return BddStepRunner.instance;
  }

  /**
   * Start a new scenario
   */
  startScenario(scenarioName: string): void {
    this.currentScenario = {
      scenarioName,
      totalSteps: 0,
      passedSteps: 0,
      failedSteps: 0,
      skippedSteps: 0,
      totalDuration: 0,
      steps: [],
      status: StepStatus.PENDING,
      startTime: new Date().toISOString(),
      endTime: '',
    };

    logger.info(`🎯 Scenario: ${scenarioName}`);
  }

  /**
   * Execute Given step
   */
  async given(description: string, fn: () => Promise<void>): Promise<void> {
    await this.executeStep('Given', description, fn);
  }

  /**
   * Execute When step
   */
  async when(description: string, fn: () => Promise<void>): Promise<void> {
    await this.executeStep('When', description, fn);
  }

  /**
   * Execute Then step
   */
  async then(description: string, fn: () => Promise<void>): Promise<void> {
    await this.executeStep('Then', description, fn);
  }

  /**
   * Execute And step
   */
  async and(description: string, fn: () => Promise<void>): Promise<void> {
    await this.executeStep('And', description, fn);
  }

  /**
   * Execute But step
   */
  async but(description: string, fn: () => Promise<void>): Promise<void> {
    await this.executeStep('But', description, fn);
  }

  /**
   * Execute a test step
   */
  private async executeStep(keyword: string, description: string, fn: () => Promise<void>): Promise<void> {
    if (!this.currentScenario) {
      throw new Error('No scenario started');
    }

    const startTime = Date.now();
    const step: TestStep = {
      keyword,
      description,
      status: StepStatus.PENDING,
      duration: 0,
      timestamp: new Date().toISOString(),
    };

    try {
      logger.info(`  ${keyword} ${description}`);
      await fn();
      
      step.status = StepStatus.PASSED;
      step.duration = Date.now() - startTime;
      this.currentScenario.passedSteps++;
      
      logger.info(`  ✓ ${keyword} ${description} (${step.duration}ms)`);
    } catch (error) {
      step.status = StepStatus.FAILED;
      step.duration = Date.now() - startTime;
      step.error = error as Error;
      this.currentScenario.failedSteps++;
      
      logger.error(`  ✗ ${keyword} ${description} (${step.duration}ms)`, error as Error);
      throw error;
    } finally {
      this.currentScenario.totalSteps++;
      this.currentScenario.steps.push(step);
      this.currentScenario.totalDuration += step.duration;
    }
  }

  /**
   * End current scenario
   */
  endScenario(): ScenarioReport | null {
    if (!this.currentScenario) {
      return null;
    }

    this.currentScenario.endTime = new Date().toISOString();
    
    if (this.currentScenario.failedSteps > 0) {
      this.currentScenario.status = StepStatus.FAILED;
    } else if (this.currentScenario.skippedSteps > 0) {
      this.currentScenario.status = StepStatus.SKIPPED;
    } else {
      this.currentScenario.status = StepStatus.PASSED;
    }

    const report = this.currentScenario;
    this.allScenarios.push(report);
    this.currentScenario = null;

    logger.info(`📊 Scenario Status: ${report.status} (${report.totalDuration}ms)`);
    return report;
  }

  /**
   * Get current scenario report
   */
  getCurrentScenario(): ScenarioReport | null {
    return this.currentScenario;
  }

  /**
   * Get all scenario reports
   */
  getAllScenarios(): ScenarioReport[] {
    return this.allScenarios;
  }

  /**
   * Generate execution trace
   */
  generateExecutionTrace(scenario: ScenarioReport): string {
    let trace = `\n=== EXECUTION TRACE: ${scenario.scenarioName} ===\n`;
    trace += `Status: ${scenario.status}\n`;
    trace += `Duration: ${scenario.totalDuration}ms\n`;
    trace += `Start: ${scenario.startTime}\n`;
    trace += `End: ${scenario.endTime}\n\n`;

    trace += `Steps (${scenario.totalSteps}):\n`;
    scenario.steps.forEach((step, index) => {
      const statusIcon = {
        [StepStatus.PASSED]: '✓',
        [StepStatus.FAILED]: '✗',
        [StepStatus.SKIPPED]: '-',
        [StepStatus.PENDING]: '?',
      }[step.status];

      trace += `  ${index + 1}. ${statusIcon} ${step.keyword} ${step.description} (${step.duration}ms)\n`;
      
      if (step.error) {
        trace += `     Error: ${step.error.message}\n`;
      }
    });

    trace += '\n=== END TRACE ===\n';
    return trace;
  }

  /**
   * Generate full report
   */
  generateReport(): string {
    let report = '\n=== BDD TEST REPORT ===\n';
    report += `Total Scenarios: ${this.allScenarios.length}\n`;
    
    const passed = this.allScenarios.filter(s => s.status === StepStatus.PASSED).length;
    const failed = this.allScenarios.filter(s => s.status === StepStatus.FAILED).length;
    const skipped = this.allScenarios.filter(s => s.status === StepStatus.SKIPPED).length;
    
    report += `Passed: ${passed}\n`;
    report += `Failed: ${failed}\n`;
    report += `Skipped: ${skipped}\n`;

    const totalDuration = this.allScenarios.reduce((sum, s) => sum + s.totalDuration, 0);
    report += `Total Duration: ${totalDuration}ms\n\n`;

    this.allScenarios.forEach(scenario => {
      report += this.generateExecutionTrace(scenario);
    });

    report += '======================\n';
    return report;
  }

  /**
   * Clear all scenarios
   */
  clear(): void {
    this.allScenarios = [];
    this.currentScenario = null;
  }
}

export const bddRunner = BddStepRunner.getInstance();
