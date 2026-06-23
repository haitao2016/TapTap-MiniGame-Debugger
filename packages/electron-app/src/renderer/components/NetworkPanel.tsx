import React, { useState } from 'react';
import { NetworkRequest, NetworkStats } from '@taptap/debugger-core';

interface NetworkPanelProps {
  requests: NetworkRequest[];
  stats: NetworkStats;
  onReplay?: (request: NetworkRequest) => void;
  onClear?: () => void;
}

function NetworkPanel({ requests, stats, onReplay, onClear }: NetworkPanelProps): React.ReactElement {
  const [selectedRequest, setSelectedRequest] = useState<NetworkRequest | null>(null);
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRequests = requests.filter(req => {
    const matchesMethod = filterMethod === 'all' || req.method === filterMethod;
    const matchesSearch = !searchTerm || 
      req.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.error && req.error.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesMethod && matchesSearch;
  });

  const getStatusColor = (status: number): string => {
    if (status >= 200 && status < 300) return '#22c55e';
    if (status >= 300 && status < 400) return '#3b82f6';
    if (status >= 400) return '#ef4444';
    return '#64748b';
  };

  const getMethodBadge = (method: string): string => {
    switch (method) {
      case 'GET': return 'badge-info';
      case 'POST': return 'badge-success';
      case 'PUT': return 'badge-warning';
      case 'DELETE': return 'badge-error';
      default: return 'badge-info';
    }
  };

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">网络请求</div>
        <div className="btn-group">
          <button className="btn btn-secondary btn-sm" onClick={onClear}>
            清空
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          className="input"
          placeholder="搜索URL..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '200px' }}
        />
        <select
          className="input"
          value={filterMethod}
          onChange={(e) => setFilterMethod(e.target.value)}
          style={{ width: '120px' }}
        >
          <option value="all">全部方法</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
        <div className="filter-tag">
          <span>总请求: {stats.total}</span>
        </div>
        <div className="filter-tag">
          <span>成功: {stats.success}</span>
        </div>
        <div className="filter-tag">
          <span>失败: {stats.failed}</span>
        </div>
        <div className="filter-tag">
          <span>平均耗时: {formatDuration(stats.averageDuration)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', height: 'calc(100vh - 350px)' }}>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>时间</th>
                <th>方法</th>
                <th>URL</th>
                <th>状态</th>
                <th>耗时</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr 
                  key={req.id} 
                  onClick={() => setSelectedRequest(req)}
                  style={{ 
                    cursor: 'pointer',
                    backgroundColor: selectedRequest?.id === req.id ? '#1e293b' : 'transparent'
                  }}
                >
                  <td>{formatTimestamp(req.timestamp)}</td>
                  <td>
                    <span className={`badge ${getMethodBadge(req.method)}`}>
                      {req.method}
                    </span>
                  </td>
                  <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {req.url}
                  </td>
                  <td style={{ color: getStatusColor(req.status) }}>{req.status}</td>
                  <td>{formatDuration(req.duration)}</td>
                  <td>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onReplay?.(req);
                      }}
                    >
                      重放
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRequests.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">🌐</div>
              <div className="empty-state-text">暂无网络请求数据</div>
            </div>
          )}
        </div>

        {selectedRequest && (
          <div style={{ width: '400px', overflow: 'auto', backgroundColor: '#1e293b', borderRadius: '8px', padding: '16px' }}>
            <h4 style={{ marginBottom: '12px', borderBottom: '1px solid #334155', paddingBottom: '8px' }}>请求详情</h4>
            
            <div style={{ marginBottom: '12px' }}>
              <div style={{ color: '#94a3b8', fontSize: '12px' }}>URL</div>
              <div style={{ wordBreak: 'break-all' }}>{selectedRequest.url}</div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ color: '#94a3b8', fontSize: '12px' }}>方法</div>
              <span className={`badge ${getMethodBadge(selectedRequest.method)}`}>
                {selectedRequest.method}
              </span>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ color: '#94a3b8', fontSize: '12px' }}>状态码</div>
              <span style={{ color: getStatusColor(selectedRequest.status) }}>
                {selectedRequest.status}
              </span>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ color: '#94a3b8', fontSize: '12px' }}>耗时</div>
              <span>{formatDuration(selectedRequest.duration)}</span>
            </div>

            {selectedRequest.body && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>请求体</div>
                <pre style={{ 
                  backgroundColor: '#0f3460', 
                  padding: '8px', 
                  borderRadius: '4px',
                  maxHeight: '100px',
                  overflow: 'auto',
                  fontSize: '12px'
                }}>
                  {typeof selectedRequest.body === 'string' ? selectedRequest.body : JSON.stringify(selectedRequest.body, null, 2)}
                </pre>
              </div>
            )}

            {selectedRequest.response && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>响应</div>
                <pre style={{ 
                  backgroundColor: '#0f3460', 
                  padding: '8px', 
                  borderRadius: '4px',
                  maxHeight: '150px',
                  overflow: 'auto',
                  fontSize: '12px'
                }}>
                  {typeof selectedRequest.response === 'string' ? selectedRequest.response : JSON.stringify(selectedRequest.response, null, 2)}
                </pre>
              </div>
            )}

            {selectedRequest.error && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ color: '#ef4444', fontSize: '12px' }}>错误</div>
                <pre style={{ 
                  backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                  padding: '8px', 
                  borderRadius: '4px',
                  color: '#ef4444',
                  fontSize: '12px'
                }}>
                  {selectedRequest.error}
                </pre>
              </div>
            )}

            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedRequest(null)}
            >
              关闭
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default NetworkPanel;