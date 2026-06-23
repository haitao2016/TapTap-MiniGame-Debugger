import { LogCollector } from '../../src/modules/logger/LogCollector';
import { LogFilter } from '../../src/modules/logger/LogFilter';
import { LogExporter } from '../../src/modules/logger/LogExporter';
import { LogStats } from '../../src/modules/logger/LogStats';
import { LogEntry, LogLevel } from '../../src/types';

describe('Log Module', () => {
  let collector: LogCollector;
  let filter: LogFilter;
  let exporter: LogExporter;
  let stats: LogStats;

  beforeEach(() => {
    collector = new LogCollector();
    filter = new LogFilter();
    exporter = new LogExporter();
    stats = new LogStats();
  });

  test('LogCollector should collect logs', () => {
    const log: LogEntry = {
      id: 'test-1',
      timestamp: Date.now(),
      level: LogLevel.INFO,
      message: 'Test message',
      source: 'test.ts'
    };
    collector.collect(log);
    expect(collector.getAllLogs()).toHaveLength(1);
  });

  test('LogFilter should filter by level', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Info', source: 'a.ts' },
      { id: '2', timestamp: 2000, level: LogLevel.ERROR, message: 'Error', source: 'b.ts' },
      { id: '3', timestamp: 3000, level: LogLevel.WARN, message: 'Warn', source: 'c.ts' }
    ];
    const filtered = filter.filter(logs, { level: LogLevel.ERROR });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].level).toBe(LogLevel.ERROR);
  });

  test('LogExporter should export to JSON', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Test', source: 'test.ts' }
    ];
    const json = exporter.exportToJSON(logs);
    expect(json).toContain('"message":"Test"');
  });

  test('LogStats should calculate statistics', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Info', source: 'a.ts' },
      { id: '2', timestamp: 2000, level: LogLevel.ERROR, message: 'Error', source: 'b.ts' },
      { id: '3', timestamp: 3000, level: LogLevel.ERROR, message: 'Error2', source: 'c.ts' }
    ];
    const logStats = stats.calculate(logs);
    expect(logStats.total).toBe(3);
    expect(logStats.errors).toBe(2);
  });
});