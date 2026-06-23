import React, { useState } from 'react';

interface ConnectionStatusProps {
  isConnected: boolean;
  connectionUrl: string;
  onConnect: () => void;
  onDisconnect: () => void;
  onUrlChange: (url: string) => void;
}

function ConnectionStatus({
  isConnected,
  connectionUrl,
  onConnect,
  onDisconnect,
  onUrlChange,
}: ConnectionStatusProps): React.ReactElement {
  const [localUrl, setLocalUrl] = useState(connectionUrl);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalUrl(e.target.value);
    onUrlChange(e.target.value);
  };

  const handleToggleConnection = () => {
    if (isConnected) {
      onDisconnect();
    } else {
      onConnect();
    }
  };

  return (
    <div className="connection-status">
      <div className="connection-url">
        <input
          type="text"
          className="input"
          value={localUrl}
          onChange={handleUrlChange}
          placeholder="WebSocket URL"
        />
      </div>
      <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></div>
      <button
        className={`btn ${isConnected ? 'btn-danger' : 'btn-success'}`}
        onClick={handleToggleConnection}
      >
        {isConnected ? '断开连接' : '连接'}
      </button>
    </div>
  );
}

export default ConnectionStatus;