export * from './injection';
export * from './collectors';
export * from './communication';

import { SDKInjector } from './injection/SDKInjector';
import { LogCollectorSDK } from './collectors/LogCollectorSDK';
import { PerformanceCollectorSDK } from './collectors/PerformanceCollectorSDK';
import { NetworkCollectorSDK } from './collectors/NetworkCollectorSDK';
import { WebSocketServer } from './communication/WebSocketServer';

export class TapTapDebuggerSDK {
  public injector = new SDKInjector();
  public logCollector = new LogCollectorSDK();
  public performanceCollector = new PerformanceCollectorSDK();
  public networkCollector = new NetworkCollectorSDK();
  public server = new WebSocketServer();

  init(config: { port?: number; autoStart?: boolean }): void {
    const port = config.port || 9527;
    this.server.start(port);

    if (config.autoStart !== false) {
      this.startCollecting();
    }
  }

  startCollecting(): void {
    this.logCollector.start();
    this.performanceCollector.start();
    this.networkCollector.start();
  }

  stopCollecting(): void {
    this.logCollector.stop();
    this.performanceCollector.stop();
    this.networkCollector.stop();
  }

  destroy(): void {
    this.stopCollecting();
    this.server.stop();
  }
}