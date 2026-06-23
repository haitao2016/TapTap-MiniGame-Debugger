export * from './types';

export * from './modules/logger';
export * from './modules/performance';
export * from './modules/network';

export * from './communication';

export * from './errors';

import { LogCollector, LogFilter, LogExporter, LogStats } from './modules/logger';
import { PerformanceCollector, PerformanceAnalyzer, PerformanceReporter } from './modules/performance';
import { NetworkInterceptor, NetworkRecorder, NetworkReplay } from './modules/network';
import { WebSocketClient, MessageHandler, Protocol } from './communication';
import { ErrorHandler } from './errors';

export class DebuggerCore {
  public logger = {
    collector: new LogCollector(),
    filter: new LogFilter(),
    exporter: new LogExporter(),
    stats: new LogStats()
  };

  public performance = {
    collector: new PerformanceCollector(),
    analyzer: new PerformanceAnalyzer(),
    reporter: new PerformanceReporter()
  };

  public network = {
    interceptor: new NetworkInterceptor(),
    recorder: new NetworkRecorder(),
    replay: new NetworkReplay()
  };

  public communication = {
    client: new WebSocketClient(),
    handler: new MessageHandler(),
    protocol: Protocol
  };

  public errors = new ErrorHandler();
}