import React from 'react';
import { LogStats, NetworkStats } from '@taptap/debugger-core';

interface MainScreenProps {
  logStats?: LogStats;
  networkStats?: NetworkStats;
  isConnected?: boolean;
  connectionTime?: number;
}

function MainScreen({ logStats, networkStats, isConnected, connectionTime }: MainScreenProps): React.ReactElement {
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}分${secs}秒`;
  };

  return (
    <div className="screen">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">调试器概览</h2>
          <div className={`badge ${isConnected ? 'badge-success' : 'badge-warning'}`}>
            {isConnected ? '已连接' : '未连接'}
          </div>
        </div>
        
        {isConnected && connectionTime && (
          <div style={{ marginBottom: '16px', color: '#94a3b8', fontSize: '14px' }}>
            已连接时长: {formatDuration(Math.floor((Date.now() - connectionTime) / 1000))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#6366f1' }}>
              {logStats?.total || 0}
            </div>
            <div className="metric-label">日志总数</div>
          </div>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#ef4444' }}>
              {logStats?.errors || 0}
            </div>
            <div className="metric-label">错误日志</div>
          </div>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#f59e0b' }}>
              {logStats?.warnings || 0}
            </div>
            <div className="metric-label">警告日志</div>
          </div>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#22c55e' }}>
              {networkStats?.total || 0}
            </div>
            <div className="metric-label">网络请求</div>
          </div>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#22c55e' }}>
              {networkStats?.success || 0}
            </div>
            <div className="metric-label">成功请求</div>
          </div>
          <div className="metric-card">
            <div className="metric-value" style={{ color: '#ef4444' }}>
              {networkStats?.failed || 0}
            </div>
            <div className="metric-label">失败请求</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">快速操作</h3>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary">
            📥 导入日志文件
          </button>
          <button className="btn btn-secondary">
            📤 导出日志
          </button>
          <button className="btn btn-secondary">
            🎯 开始性能分析
          </button>
          <button className="btn btn-secondary">
            🔄 重放网络请求
          </button>
          <button className="btn btn-danger">
            🗑️ 清空所有数据
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">使用指南</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '12px', backgroundColor: '#0f3460', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>1️⃣</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>连接游戏</div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>在顶部输入WebSocket地址并连接</div>
          </div>
          <div style={{ padding: '12px', backgroundColor: '#0f3460', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>2️⃣</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>查看日志</div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>切换到日志标签页查看实时日志</div>
          </div>
          <div style={{ padding: '12px', backgroundColor: '#0f3460', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>3️⃣</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>监控性能</div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>查看FPS、内存、CPU等指标</div>
          </div>
          <div style={{ padding: '12px', backgroundColor: '#0f3460', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>4️⃣</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>分析网络</div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>查看网络请求详情和耗时</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">版本信息</h3>
        </div>
        <div style={{ display: 'flex', gap: '24px', color: '#94a3b8', fontSize: '14px' }}>
          <span>调试器版本: 1.0.0</span>
          <span>核心模块: @taptap/debugger-core</span>
          <span>SDK: @taptap/debugger-sdk</span>
        </div>
      </div>
    </div>
  );
}

export default MainScreen;