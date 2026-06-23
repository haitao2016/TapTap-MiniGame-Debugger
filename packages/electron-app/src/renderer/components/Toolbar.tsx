import React from 'react';

type ScreenType = 'main' | 'logs' | 'performance' | 'network';

interface ToolbarProps {
  currentScreen: ScreenType;
  onScreenChange: (screen: ScreenType) => void;
}

const toolbarItems: { id: ScreenType; label: string; icon: string }[] = [
  { id: 'main', label: '概览', icon: '📊' },
  { id: 'logs', label: '日志', icon: '📝' },
  { id: 'performance', label: '性能', icon: '⚡' },
  { id: 'network', label: '网络', icon: '🌐' },
];

function Toolbar({ currentScreen, onScreenChange }: ToolbarProps): React.ReactElement {
  return (
    <div className="toolbar">
      {toolbarItems.map((item) => (
        <button
          key={item.id}
          className={`toolbar-btn ${currentScreen === item.id ? 'active' : ''}`}
          onClick={() => onScreenChange(item.id)}
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default Toolbar;