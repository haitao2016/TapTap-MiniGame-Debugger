import React, { useState } from 'react';
import MainScreen from './screens/MainScreen';
import LogScreen from './screens/LogScreen';
import PerformanceScreen from './screens/PerformanceScreen';
import NetworkScreen from './screens/NetworkScreen';
import Toolbar from './components/Toolbar';
import ConnectionStatus from './components/ConnectionStatus';
import './styles/main.css';

type ScreenType = 'main' | 'logs' | 'performance' | 'network';

function App(): React.ReactElement {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('main');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionUrl, setConnectionUrl] = useState('ws://localhost:9527');

  const handleScreenChange = (screen: ScreenType) => {
    setCurrentScreen(screen);
  };

  const handleConnect = () => {
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
  };

  const handleUrlChange = (url: string) => {
    setConnectionUrl(url);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'logs':
        return <LogScreen />;
      case 'performance':
        return <PerformanceScreen />;
      case 'network':
        return <NetworkScreen />;
      case 'main':
      default:
        return <MainScreen />;
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">TapTap MiniGame Debugger</h1>
        </div>
        <ConnectionStatus
          isConnected={isConnected}
          connectionUrl={connectionUrl}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          onUrlChange={handleUrlChange}
        />
      </header>
      <Toolbar currentScreen={currentScreen} onScreenChange={handleScreenChange} />
      <main className="app-main">{renderScreen()}</main>
    </div>
  );
}

export default App;