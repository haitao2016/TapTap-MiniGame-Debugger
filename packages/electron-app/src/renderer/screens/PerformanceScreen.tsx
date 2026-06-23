import React, { useState, useEffect } from 'react';
import PerformanceMonitor from '../components/PerformanceMonitor';
import { PerformanceMetrics, PerformanceAlert } from '@taptap/debugger-core';

function PerformanceScreen(): React.ReactElement {
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isMonitoring) {
      interval = setInterval(() => {
        const newMetric: PerformanceMetrics = {
          fps: Math.floor(Math.random() * 30) + 40,
          memory: {
            used: Math.floor(Math.random() * 200) + 100,
            total: 512,
            limit: 512
          },
          cpu: Math.floor(Math.random() * 40) + 10,
          renderTime: Math.floor(Math.random() * 10) + 10,
          networkLatency: Math.floor(Math.random() * 100) + 20,
          timestamp: Date.now()
        };

        setMetrics(prev => {
          const updated = [...prev, newMetric];
          if (updated.length > 100) {
            return updated.slice(-100);
          }
          return updated;
        });

        if (newMetric.fps < 50) {
          setAlerts(prev => [...prev, {
            type: 'fps_drop',
            threshold: 50,
            actual: newMetric.fps,
            timestamp: Date.now()
          }]);
        }

        const memoryPercent = (newMetric.memory.used / newMetric.memory.limit) * 100;
        if (memoryPercent > 80) {
          setAlerts(prev => [...prev, {
            type: 'memory_leak',
            threshold: 80,
            actual: memoryPercent,
            timestamp: Date.now()
          }]);
        }
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isMonitoring]);

  const handleStartMonitoring = () => {
    setIsMonitoring(true);
  };

  const handleStopMonitoring = () => {
    setIsMonitoring(false);
  };

  const handleClearData = () => {
    setMetrics([]);
    setAlerts([]);
  };

  const handleExportReport = () => {
    const report = {
      metrics,
      alerts,
      generatedAt: Date.now(),
      duration: metrics.length > 1 
        ? (metrics[metrics.length - 1].timestamp - metrics[0].timestamp) / 1000 
        : 0
    };
    const data = JSON.stringify(report, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="screen">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">性能分析</h2>
          <div className="btn-group">
            {!isMonitoring ? (
              <button className="btn btn-success" onClick={handleStartMonitoring}>
                ▶️ 开始监控
              </button>
            ) : (
              <button className="btn btn-danger" onClick={handleStopMonitoring}>
                ⏹️ 停止监控
              </button>
            )}
            <button className="btn btn-secondary" onClick={handleExportReport}>
              📤 导出报告
            </button>
            <button className="btn btn-secondary" onClick={handleClearData}>
              🗑️ 清空数据
            </button>
          </div>
        </div>

        {isMonitoring && (
          <div className="filter-bar">
            <div className="badge badge-success" style={{ animation: 'pulse 2s infinite' }}>
              🟢 监控中
            </div>
            <div className="filter-tag">
              <span>采样数: {metrics.length}</span>
            </div>
            <div className="filter-tag">
              <span>警告数: {alerts.length}</span>
            </div>
          </div>
        )}

        <PerformanceMonitor metrics={metrics} alerts={alerts} />
      </div>
    </div>
  );
}

export default PerformanceScreen;