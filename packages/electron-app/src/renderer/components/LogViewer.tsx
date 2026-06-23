import React from 'react';
import { LogEntry, LogLevel } from '@taptap/debugger-core';

interface LogViewerProps {
  logs: LogEntry[];
  onFilterChange?: (filters: { level?: LogLevel }) => void;
}

function LogViewer({ logs }: LogViewerProps): React.ReactElement {
  const getLevelStyle = (level: LogLevel): string => {
    switch (level) {
      case LogLevel.INFO:
        return 'info';
      case LogLevel.WARN:
        return 'warn';
      case LogLevel.ERROR:
        return 'error';
      case LogLevel.DEBUG:
      default:
        return 'debug';
    }
  };

  const getLevelLabel = (level: LogLevel): string => {
    switch (level) {
      case LogLevel.INFO:
        return 'INFO';
      case LogLevel.WARN:
        return 'WARN';
      case LogLevel.ERROR:
        return 'ERROR';
      case LogLevel.DEBUG:
      default:
        return 'DEBUG';
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  if (logs.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📝</div>
        <div className="empty-state-text">暂无日志数据</div>
        <div className="empty-state-text" style={{ fontSize: '12px', marginTop: '4px' }}>
          连接到游戏后将显示日志
        </div>
      </div>
    );
  }

  return (
    <div className="scrollable-list">
      {logs.map((log) => (
        <div key={log.id} className={`log-item ${getLevelStyle(log.level)}`}>
          <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
          <span className={`log-level badge ${getLevelStyle(log.level)}`}>
            {getLevelLabel(log.level)}
          </span>
          <span className="log-message">{log.message}</span>
          <span className="log-source">{log.source}</span>
          {log.stack && (
            <div style={{ paddingLeft: '80px', marginTop: '4px', color: '#64748b', fontSize: '11px' }}>
              {log.stack}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default LogViewer;