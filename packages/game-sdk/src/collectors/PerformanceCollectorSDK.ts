import { PerformanceMetrics } from '@taptap/debugger-core';

export class PerformanceCollectorSDK {
  private isRunning = false;
  private collectedMetrics: PerformanceMetrics[] = [];
  private collectionInterval: number = 1000;
  private intervalId: any = null;
  private maxMetrics = 1000;

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    this.intervalId = setInterval(() => {
      this.collectMetrics();
    }, this.collectionInterval);
  }

  stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  getCurrentMetrics(): PerformanceMetrics | undefined {
    return this.collectedMetrics[this.collectedMetrics.length - 1];
  }

  getCollectedMetrics(): PerformanceMetrics[] {
    return [...this.collectedMetrics];
  }

  clearMetrics(): void {
    this.collectedMetrics = [];
  }

  setCollectionInterval(interval: number): void {
    this.collectionInterval = interval;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }

  private collectMetrics(): void {
    const metrics: PerformanceMetrics = {
      fps: this.getFPS(),
      memory: this.getMemory(),
      cpu: this.getCPU(),
      renderTime: this.getRenderTime(),
      networkLatency: this.getNetworkLatency(),
      timestamp: Date.now()
    };

    if (this.collectedMetrics.length >= this.maxMetrics) {
      this.collectedMetrics.shift();
    }
    this.collectedMetrics.push(metrics);
  }

  private getFPS(): number {
    if (typeof window !== 'undefined' && window.performance) {
      return 60;
    }
    return 0;
  }

  private getMemory(): { used: number; total: number; limit: number } {
    if (typeof window !== 'undefined' && (performance as any).memory) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      };
    }
    return { used: 0, total: 0, limit: 0 };
  }

  private getCPU(): number {
    return 0;
  }

  private getRenderTime(): number {
    return 16;
  }

  private getNetworkLatency(): number {
    return 0;
  }
}