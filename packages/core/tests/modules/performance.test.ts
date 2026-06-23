import { PerformanceCollector } from '../../src/modules/performance/PerformanceCollector';
import { PerformanceAnalyzer } from '../../src/modules/performance/PerformanceAnalyzer';
import { PerformanceReporter } from '../../src/modules/performance/PerformanceReporter';
import { PerformanceMetrics, PerformanceAlert } from '../../src/types';

describe('Performance Module', () => {
  let collector: PerformanceCollector;
  let analyzer: PerformanceAnalyzer;
  let reporter: PerformanceReporter;

  beforeEach(() => {
    collector = new PerformanceCollector();
    analyzer = new PerformanceAnalyzer();
    reporter = new PerformanceReporter();
  });

  test('PerformanceCollector should collect metrics', () => {
    const metrics: PerformanceMetrics = {
      fps: 60,
      memory: { used: 100, total: 200, limit: 500 },
      cpu: 30,
      renderTime: 16,
      networkLatency: 50,
      timestamp: Date.now()
    };
    collector.collect(metrics);
    expect(collector.getAllMetrics()).toHaveLength(1);
  });

  test('PerformanceAnalyzer should detect FPS drops', () => {
    const metrics: PerformanceMetrics[] = [
      { fps: 60, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 1000 },
      { fps: 30, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 2000 }
    ];
    const alerts = analyzer.analyze(metrics, { fpsThreshold: 50 });
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts[0].type).toBe('fps_drop');
  });

  test('PerformanceReporter should generate report', () => {
    const metrics: PerformanceMetrics[] = [
      { fps: 60, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 1000 },
      { fps: 55, memory: { used: 120, total: 200, limit: 500 }, cpu: 35, renderTime: 18, networkLatency: 60, timestamp: 2000 }
    ];
    const report = reporter.generateReport(metrics);
    expect(report.averageFPS).toBeDefined();
    expect(report.minFPS).toBe(55);
    expect(report.maxFPS).toBe(60);
  });
});