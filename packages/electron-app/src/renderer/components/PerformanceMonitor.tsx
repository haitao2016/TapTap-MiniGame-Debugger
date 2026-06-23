import React, { useEffect, useRef } from 'react';
import { PerformanceMetrics, PerformanceAlert } from '@taptap/debugger-core';

interface PerformanceMonitorProps {
  metrics: PerformanceMetrics[];
  alerts: PerformanceAlert[];
}

function PerformanceMonitor({ metrics, alerts }: PerformanceMonitorProps): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fpsCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    drawMemoryChart();
    drawFPSChart();
  }, [metrics]);

  const drawMemoryChart = () => {
    const canvas = canvasRef.current;
    if (!canvas || metrics.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const maxMemory = Math.max(...metrics.map(m => m.memory.limit), 1);
    const points = metrics.map((m, i) => ({
      x: (i / (metrics.length - 1)) * width,
      y: height - (m.memory.used / maxMemory) * height
    }));

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(99, 102, 241, 0.1)';
    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    for (let i = 0; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();
    ctx.fill();
  };

  const drawFPSChart = () => {
    const canvas = fpsCanvasRef.current;
    if (!canvas || metrics.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const points = metrics.map((m, i) => ({
      x: (i / (metrics.length - 1)) * width,
      y: height - (m.fps / 60) * height
    }));

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    
    const fpsColors = metrics.map(m => m.fps >= 50 ? '#22c55e' : m.fps >= 30 ? '#f59e0b' : '#ef4444');
    
    for (let i = 1; i < points.length; i++) {
      ctx.beginPath();
      ctx.moveTo(points[i - 1].x, points[i - 1].y);
      ctx.lineTo(points[i].x, points[i].y);
      ctx.strokeStyle = fpsColors[i];
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };

  const latestMetrics = metrics[metrics.length - 1];

  const getFPSColor = (fps: number): string => {
    if (fps >= 50) return '#22c55e';
    if (fps >= 30) return '#f59e0b';
    return '#ef4444';
  };

  const getMemoryPercent = (used: number, limit: number): number => {
    return Math.round((used / limit) * 100);
  };

  const getMemoryColor = (percent: number): string => {
    if (percent < 60) return '#22c55e';
    if (percent < 80) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div>
      <div className="performance-metrics">
        <div className="metric-card">
          <div className="metric-value" style={{ color: latestMetrics ? getFPSColor(latestMetrics.fps) : '#6366f1' }}>
            {latestMetrics ? latestMetrics.fps : '--'}
          </div>
          <div className="metric-label">FPS</div>
        </div>
        <div className="metric-card">
          <div className="metric-value" style={{ color: latestMetrics ? getMemoryColor(getMemoryPercent(latestMetrics.memory.used, latestMetrics.memory.limit)) : '#6366f1' }}>
            {latestMetrics ? `${getMemoryPercent(latestMetrics.memory.used, latestMetrics.memory.limit)}%` : '--'}
          </div>
          <div className="metric-label">内存使用</div>
          <div className="metric-unit">{latestMetrics ? `${(latestMetrics.memory.used / 1024).toFixed(1)} / ${(latestMetrics.memory.limit / 1024).toFixed(1)} MB` : ''}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value">{latestMetrics ? latestMetrics.cpu : '--'}%</div>
          <div className="metric-label">CPU占用</div>
        </div>
        <div className="metric-card">
          <div className="metric-value">{latestMetrics ? latestMetrics.renderTime : '--'}ms</div>
          <div className="metric-label">渲染时间</div>
        </div>
        <div className="metric-card">
          <div className="metric-value">{latestMetrics ? latestMetrics.networkLatency : '--'}ms</div>
          <div className="metric-label">网络延迟</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">内存使用趋势</h3>
        </div>
        <div className="chart-container">
          <canvas ref={canvasRef} width={800} height={200} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">FPS趋势</h3>
        </div>
        <div className="chart-container">
          <canvas ref={fpsCanvasRef} width={800} height={200} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">性能警告</h3>
            <span className="badge badge-warning">{alerts.length}</span>
          </div>
          <div className="scrollable-list">
            {alerts.map((alert, index) => (
              <div key={index} className={`log-item ${alert.type === 'fps_drop' ? 'warn' : 'error'}`}>
                <span className="log-timestamp">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                <span className="log-message">
                  {alert.type === 'fps_drop' && `FPS下降: 当前 ${alert.actual}，阈值 ${alert.threshold}`}
                  {alert.type === 'memory_leak' && `内存泄漏: 当前 ${alert.actual}MB，阈值 ${alert.threshold}MB`}
                  {alert.type === 'cpu_spike' && `CPU峰值: 当前 ${alert.actual}%，阈值 ${alert.threshold}%`}
                  {alert.type === 'render_slow' && `渲染缓慢: 当前 ${alert.actual}ms，阈值 ${alert.threshold}ms`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PerformanceMonitor;