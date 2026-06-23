import { LogEntry, LogFilterOptions, LogLevel } from '../../types';

export class LogFilter {
  filter(logs: LogEntry[], options: LogFilterOptions): LogEntry[] {
    let filtered = [...logs];

    if (options.level) {
      const levels = Array.isArray(options.level) ? options.level : [options.level];
      filtered = filtered.filter(log => levels.includes(log.level));
    }

    if (options.startTime) {
      filtered = filtered.filter(log => log.timestamp >= options.startTime!);
    }

    if (options.endTime) {
      filtered = filtered.filter(log => log.timestamp <= options.endTime!);
    }

    if (options.keywords && options.keywords.length > 0) {
      filtered = filtered.filter(log =>
        options.keywords!.some(keyword =>
          log.message.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    }

    if (options.source && options.source.length > 0) {
      filtered = filtered.filter(log =>
        options.source!.includes(log.source)
      );
    }

    return filtered;
  }

  search(logs: LogEntry[], keyword: string): LogEntry[] {
    const lowerKeyword = keyword.toLowerCase();
    return logs.filter(log =>
      log.message.toLowerCase().includes(lowerKeyword) ||
      log.source.toLowerCase().includes(lowerKeyword) ||
      (log.stack && log.stack.toLowerCase().includes(lowerKeyword))
    );
  }
}