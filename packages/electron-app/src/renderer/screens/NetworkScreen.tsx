import React, { useState, useEffect } from 'react';
import NetworkPanel from '../components/NetworkPanel';
import { NetworkRequest, NetworkStats } from '@taptap/debugger-core';

function NetworkScreen(): React.ReactElement {
  const [requests, setRequests] = useState<NetworkRequest[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const stats: NetworkStats = {
    total: requests.length,
    success: requests.filter(r => r.status >= 200 && r.status < 300).length,
    failed: requests.filter(r => r.status === 0 || r.status >= 400).length,
    averageDuration: requests.length > 0 
      ? requests.reduce((sum, r) => sum + r.duration, 0) / requests.length 
      : 0,
    maxDuration: requests.length > 0 
      ? Math.max(...requests.map(r => r.duration)) 
      : 0
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRecording) {
      interval = setInterval(() => {
        const methods = ['GET', 'POST', 'PUT', 'DELETE'] as const;
        const urls = [
          'https://api.taptap.com/game/data',
          'https://api.taptap.com/user/profile',
          'https://api.taptap.com/game/leaderboard',
          'https://api.taptap.com/game/save',
          'https://api.taptap.com/game/assets'
        ];
        const statusCodes = [200, 200, 200, 200, 200, 404, 500, 302];

        const newRequest: NetworkRequest = {
          id: `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          url: urls[Math.floor(Math.random() * urls.length)],
          method: methods[Math.floor(Math.random() * methods.length)],
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token'
          },
          body: Math.random() > 0.5 ? { data: 'test' } : undefined,
          status: statusCodes[Math.floor(Math.random() * statusCodes.length)],
          duration: Math.floor(Math.random() * 500) + 50,
          timestamp: Date.now(),
          response: Math.random() > 0.7 ? { success: true, data: {} } : undefined,
          error: Math.random() > 0.85 ? 'Network timeout' : undefined
        };

        setRequests(prev => [...prev, newRequest]);
      }, 2000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRecording]);

  const handleStartRecording = () => {
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
  };

  const handleClearRequests = () => {
    setRequests([]);
  };

  const handleReplay = async (request: NetworkRequest) => {
    const replayedRequest: NetworkRequest = {
      ...request,
      id: `replay-${request.id}`,
      timestamp: Date.now(),
      duration: Math.floor(Math.random() * 300) + 50,
      status: request.status === 200 ? 200 : 200
    };
    setRequests(prev => [...prev, replayedRequest]);
  };

  return (
    <div className="screen">
      <div className="card-header" style={{ padding: '0 16px', marginBottom: '16px' }}>
        <h2 className="card-title">网络请求监控</h2>
        <div className="btn-group">
          {!isRecording ? (
            <button className="btn btn-success" onClick={handleStartRecording}>
              ▶️ 开始记录
            </button>
          ) : (
            <button className="btn btn-danger" onClick={handleStopRecording}>
              ⏹️ 停止记录
            </button>
          )}
          <button className="btn btn-secondary" onClick={handleClearRequests}>
            🗑️ 清空
          </button>
        </div>
      </div>

      {isRecording && (
        <div className="filter-bar" style={{ marginBottom: '16px' }}>
          <div className="badge badge-success" style={{ animation: 'pulse 2s infinite' }}>
            🟢 记录中
          </div>
        </div>
      )}

      <NetworkPanel 
        requests={requests} 
        stats={stats}
        onReplay={handleReplay}
        onClear={handleClearRequests}
      />
    </div>
  );
}

export default NetworkScreen;