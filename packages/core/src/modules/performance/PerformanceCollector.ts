import { PerformanceMetrics } from '../../types';

export class PerformanceCollector {
  private metrics: PerformanceMetrics[] = [];
  private maxMetrics: number = 1000;

  collect(metrics: PerformanceMetrics): void {
    if (this.metrics.length >= this.maxMetrics) {
      this.metrics.shift();
    }
    this.metrics.push(metrics);
  }

  getAllMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getMetricsByRange(start: number, end: number): PerformanceMetrics[] {
    return this.metrics.filter(m =>
      m.timestamp >= start && m.timestamp <= end
    );
  }

  getLatestMetrics(): PerformanceMetrics | undefined {
    return this.metrics[this.metrics.length - 1];
  }

  clear(): void {
    this.metrics = [];
  }

  setMaxMetrics(max: number): void {
    this.maxMetrics = max;
  }
}