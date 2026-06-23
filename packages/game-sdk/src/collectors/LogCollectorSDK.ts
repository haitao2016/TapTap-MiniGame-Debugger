import { LogLevel, LogEntry } from '@taptap/debugger-core';

export class LogCollectorSDK {
  private originalConsole: any = {};
  private collectedLogs: LogEntry[] = [];
  private isRunning = false;
  private maxLogs = 1000;

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    this.originalConsole = {
      log: console.log,
      info: console.info,
      warn: console.warn,
      error: console.error,
      debug: console.debug
    };

    this.interceptConsole();
  }

  stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    Object.assign(console, this.originalConsole);
  }

  getCollectedLogs(): LogEntry[] {
    return [...this.collectedLogs];
  }

  clearLogs(): void {
    this.collectedLogs = [];
  }

  private interceptConsole(): void {
    const self = this;

    console.log = function(...args: any[]) {
      self.captureLog(LogLevel.INFO, args);
      self.originalConsole.log.apply(console, args);
    };

    console.info = function(...args: any[]) {
      self.captureLog(LogLevel.INFO, args);
      self.originalConsole.info.apply(console, args);
    };

    console.warn = function(...args: any[]) {
      self.captureLog(LogLevel.WARN, args);
      self.originalConsole.warn.apply(console, args);
    };

    console.error = function(...args: any[]) {
      self.captureLog(LogLevel.ERROR, args);
      self.originalConsole.error.apply(console, args);
    };

    console.debug = function(...args: any[]) {
      self.captureLog(LogLevel.DEBUG, args);
      self.originalConsole.debug.apply(console, args);
    };
  }

  private captureLog(level: LogLevel, args: any[]): void {
    const message = args.map(arg => {
      if (typeof arg === 'object') {
        return JSON.stringify(arg);
      }
      return String(arg);
    }).join(' ');

    const log: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      level,
      message,
      source: this.getSource()
    };

    if (this.collectedLogs.length >= this.maxLogs) {
      this.collectedLogs.shift();
    }
    this.collectedLogs.push(log);
  }

  private getSource(): string {
    try {
      const stack = new Error().stack;
      if (stack) {
        const lines = stack.split('\n');
        const callerLine = lines[3] || '';
        const match = callerLine.match(/at\s+(.+)\s+\(/);
        if (match) {
          return match[1];
        }
      }
    } catch (e) {}
    return 'unknown';
  }
}