import { LogEntry, LogStats as ILogStats, LogLevel } from '../../types';

export class LogStats {
  calculate(logs: LogEntry[]): ILogStats {
    const byLevel: Record<LogLevel, number> = {
      [LogLevel.INFO]: 0,
      [LogLevel.WARN]: 0,
      [LogLevel.ERROR]: 0,
      [LogLevel.DEBUG]: 0
    };

    logs.forEach(log => {
      byLevel[log.level]++;
    });

    return {
      total: logs.length,
      byLevel,
      errors: byLevel[LogLevel.ERROR],
      warnings: byLevel[LogLevel.WARN]
    };
  }

  getTopErrors(logs: LogEntry[], limit: number = 10): LogEntry[] {
    return logs
      .filter(log => log.level === LogLevel.ERROR)
      .slice(0, limit);
  }

  getErrorFrequency(logs: LogEntry[]): Map<string, number> {
    const frequency = new Map<string, number>();
    logs
      .filter(log => log.level === LogLevel.ERROR)
      .forEach(log => {
        const key = log.message;
        frequency.set(key, (frequency.get(key) || 0) + 1);
      });
    return frequency;
  }
}