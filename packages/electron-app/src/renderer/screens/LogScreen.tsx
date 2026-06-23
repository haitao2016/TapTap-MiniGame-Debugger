import React, { useState, useMemo } from 'react';
import LogViewer from '../components/LogViewer';
import { LogEntry, LogLevel } from '@taptap/debugger-core';

function LogScreen(): React.ReactElement {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filterLevel, setFilterLevel] = useState<LogLevel | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesLevel = filterLevel === 'all' || log.level === filterLevel;
      const matchesSearch = !searchTerm || 
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.source.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesLevel && matchesSearch;
    });
  }, [logs, filterLevel, searchTerm]);

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handleExportLogs = () => {
    const data = JSON.stringify(logs, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debugger-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddTestLog = () => {
    const testLogs: LogEntry[] = [
      {
        id: `test-${Date.now()}-1`,
        timestamp: Date.now(),
        level: LogLevel.INFO,
        message: '游戏初始化完成',
        source: 'Game.ts'
      },
      {
        id: `test-${Date.now()}-2`,
        timestamp: Date.now(),
        level: LogLevel.DEBUG,
        message: '加载资源: texture.png',
        source: 'ResourceManager.ts'
      },
      {
        id: `test-${Date.now()}-3`,
        timestamp: Date.now(),
        level: LogLevel.WARN,
        message: '内存使用接近警告阈值',
        source: 'MemoryMonitor.ts'
      },
      {
        id: `test-${Date.now()}-4`,
        timestamp: Date.now(),
        level: LogLevel.ERROR,
        message: '网络请求失败: 连接超时',
        source: 'NetworkManager.ts',
        stack: 'Error: Connection timeout\n    at NetworkManager.request (NetworkManager.ts:45)\n    at Game.loadData (Game.ts:120)'
      }
    ];
    setLogs(prev => [...prev, ...testLogs]);
  };

  return (
    <div className="screen">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">日志查看</h2>
          <div className="btn-group">
            <button className="btn btn-secondary btn-sm" onClick={handleAddTestLog}>
              + 添加测试日志
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleExportLogs}>
              📤 导出
            </button>
            <button className="btn btn-danger btn-sm" onClick={handleClearLogs}>
              🗑️ 清空
            </button>
          </div>
        </div>

        <div className="filter-bar">
          <input
            type="text"
            className="input"
            placeholder="搜索日志..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '250px' }}
          />
          <select
            className="input"
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value as LogLevel | 'all')}
            style={{ width: '120px' }}
          >
            <option value="all">全部级别</option>
            <option value="info">INFO</option>
            <option value="warn">WARN</option>
            <option value="error">ERROR</option>
            <option value="debug">DEBUG</option>
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '14px' }}>
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
            自动滚动
          </label>
          <div className="filter-tag">
            <span>总数: {logs.length}</span>
          </div>
          <div className="filter-tag">
            <span>显示: {filteredLogs.length}</span>
          </div>
        </div>

        <LogViewer logs={filteredLogs} />
      </div>
    </div>
  );
}

export default LogScreen;