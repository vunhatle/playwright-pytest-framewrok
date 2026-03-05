import fs from 'fs';
import path from 'path';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  stackTrace?: string;
}

export class Logger {
  private static instance: Logger;
  private logDir: string;
  private logFile: string;
  private logs: LogEntry[] = [];
  private enableConsole: boolean = true;
  private minLevel: LogLevel = LogLevel.DEBUG;

  private constructor() {
    this.logDir = path.join(process.cwd(), 'test-results', 'logs');
    this.logFile = path.join(this.logDir, `test-${new Date().getTime()}.log`);
    this.initLogDirectory();
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private initLogDirectory(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private formatLog(entry: LogEntry): string {
    let log = `[${entry.timestamp}] [${entry.level}] ${entry.message}`;
    
    if (entry.context && Object.keys(entry.context).length > 0) {
      log += ` ${JSON.stringify(entry.context)}`;
    }
    
    if (entry.stackTrace) {
      log += `\n${entry.stackTrace}`;
    }
    
    return log;
  }

  private writeToFile(entry: LogEntry): void {
    const formattedLog = this.formatLog(entry);
    fs.appendFileSync(this.logFile, formattedLog + '\n', 'utf-8');
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context);
  }

  error(message: string, error?: Error | Record<string, any>, context?: Record<string, any>): void {
    let stackTrace: string | undefined;
    let errorContext = context || {};

    if (error instanceof Error) {
      stackTrace = error.stack;
      errorContext.error = error.message;
    } else if (error) {
      errorContext = { ...errorContext, ...error };
    }

    const entry: LogEntry = {
      timestamp: this.formatTimestamp(),
      level: LogLevel.ERROR,
      message,
      context: errorContext,
      stackTrace,
    };

    if (this.shouldLog(LogLevel.ERROR)) {
      if (this.enableConsole) {
        console.error(this.formatLog(entry));
      }
      this.writeToFile(entry);
      this.logs.push(entry);
    }
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>): void {
    const entry: LogEntry = {
      timestamp: this.formatTimestamp(),
      level,
      message,
      context,
    };

    if (this.shouldLog(level)) {
      if (this.enableConsole) {
        console.log(this.formatLog(entry));
      }
      this.writeToFile(entry);
      this.logs.push(entry);
    }
  }

  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  setConsoleOutput(enabled: boolean): void {
    this.enableConsole = enabled;
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }

  getLogFile(): string {
    return this.logFile;
  }

  clear(): void {
    this.logs = [];
  }

  getSummary(): { total: number; debug: number; info: number; warn: number; error: number } {
    return {
      total: this.logs.length,
      debug: this.logs.filter(l => l.level === LogLevel.DEBUG).length,
      info: this.logs.filter(l => l.level === LogLevel.INFO).length,
      warn: this.logs.filter(l => l.level === LogLevel.WARN).length,
      error: this.logs.filter(l => l.level === LogLevel.ERROR).length,
    };
  }
}

export const logger = Logger.getInstance();
