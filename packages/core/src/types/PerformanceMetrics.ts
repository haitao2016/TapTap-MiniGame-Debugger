export interface MemoryInfo {
  used: number;
  total: number;
  limit: number;
}

export interface PerformanceMetrics {
  fps: number;
  memory: MemoryInfo;
  cpu: number;
  renderTime: number;
  networkLatency: number;
  timestamp: number;
}

export interface PerformanceAlert {
  type: 'fps_drop' | 'memory_leak' | 'cpu_spike' | 'render_slow';
  threshold: number;
  actual: number;
  timestamp: number;
}

export interface PerformanceReport {
  averageFPS: number;
  minFPS: number;
  maxFPS: number;
  averageMemory: number;
  peakMemory: number;
  averageCPU: number;
  peakCPU: number;
  averageRenderTime: number;
  alerts: PerformanceAlert[];
  duration: number;
}