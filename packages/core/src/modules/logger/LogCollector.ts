import { LogEntry } from '../../types';

export class LogCollector {
  private logs: LogEntry[] = [];
  private maxLogs: number = 10000;

  collect(log: LogEntry): void {
    if (this.logs.length >= this.maxLogs) {
      this.logs.shift();
    }
    this.logs.push(log);
  }

  getAllLogs(): LogEntry[] {
    return [...this.logs];
  }

  getLogsByRange(start: number, end: number): LogEntry[] {
    return this.logs.filter(log =>
      log.timestamp >= start && log.timestamp <= end
    );
  }

  clear(): void {
    this.logs = [];
  }

  setMaxLogs(max: number): void {
    this.maxLogs = max;
  }
}