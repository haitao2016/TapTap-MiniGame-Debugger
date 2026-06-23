import { PerformanceMetrics, PerformanceAlert } from '../../types';

export interface AnalysisThresholds {
  fpsThreshold?: number;
  memoryThreshold?: number;
  cpuThreshold?: number;
  renderTimeThreshold?: number;
}

export class PerformanceAnalyzer {
  analyze(
    metrics: PerformanceMetrics[],
    thresholds: AnalysisThresholds
  ): PerformanceAlert[] {
    const alerts: PerformanceAlert[] = [];

    metrics.forEach(m => {
      if (thresholds.fpsThreshold && m.fps < thresholds.fpsThreshold) {
        alerts.push({
          type: 'fps_drop',
          threshold: thresholds.fpsThreshold,
          actual: m.fps,
          timestamp: m.timestamp
        });
      }

      if (thresholds.memoryThreshold && m.memory.used > thresholds.memoryThreshold) {
        alerts.push({
          type: 'memory_leak',
          threshold: thresholds.memoryThreshold,
          actual: m.memory.used,
          timestamp: m.timestamp
        });
      }

      if (thresholds.cpuThreshold && m.cpu > thresholds.cpuThreshold) {
        alerts.push({
          type: 'cpu_spike',
          threshold: thresholds.cpuThreshold,
          actual: m.cpu,
          timestamp: m.timestamp
        });
      }

      if (thresholds.renderTimeThreshold && m.renderTime > thresholds.renderTimeThreshold) {
        alerts.push({
          type: 'render_slow',
          threshold: thresholds.renderTimeThreshold,
          actual: m.renderTime,
          timestamp: m.timestamp
        });
      }
    });

    return alerts;
  }

  detectMemoryLeak(metrics: PerformanceMetrics[]): boolean {
    if (metrics.length < 10) return false;

    const recentMetrics = metrics.slice(-10);
    const memoryValues = recentMetrics.map(m => m.memory.used);

    let increasingCount = 0;
    for (let i = 1; i < memoryValues.length; i++) {
      if (memoryValues[i] > memoryValues[i - 1]) {
        increasingCount++;
      }
    }

    return increasingCount >= 8;
  }
}