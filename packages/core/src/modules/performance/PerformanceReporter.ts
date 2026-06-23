import { PerformanceMetrics, PerformanceReport, PerformanceAlert } from '../../types';
import { PerformanceAnalyzer, AnalysisThresholds } from './PerformanceAnalyzer';

export class PerformanceReporter {
  private analyzer = new PerformanceAnalyzer();

  generateReport(
    metrics: PerformanceMetrics[],
    thresholds?: AnalysisThresholds
  ): PerformanceReport {
    if (metrics.length === 0) {
      return {
        averageFPS: 0,
        minFPS: 0,
        maxFPS: 0,
        averageMemory: 0,
        peakMemory: 0,
        averageCPU: 0,
        peakCPU: 0,
        averageRenderTime: 0,
        alerts: [],
        duration: 0
      };
    }

    const fpsValues = metrics.map(m => m.fps);
    const memoryValues = metrics.map(m => m.memory.used);
    const cpuValues = metrics.map(m => m.cpu);
    const renderTimeValues = metrics.map(m => m.renderTime);

    const alerts = thresholds
      ? this.analyzer.analyze(metrics, thresholds)
      : [];

    const duration = metrics.length > 1
      ? metrics[metrics.length - 1].timestamp - metrics[0].timestamp
      : 0;

    return {
      averageFPS: this.average(fpsValues),
      minFPS: Math.min(...fpsValues),
      maxFPS: Math.max(...fpsValues),
      averageMemory: this.average(memoryValues),
      peakMemory: Math.max(...memoryValues),
      averageCPU: this.average(cpuValues),
      peakCPU: Math.max(...cpuValues),
      averageRenderTime: this.average(renderTimeValues),
      alerts,
      duration
    };
  }

  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  exportReport(report: PerformanceReport): string {
    return JSON.stringify(report, null, 2);
  }
}