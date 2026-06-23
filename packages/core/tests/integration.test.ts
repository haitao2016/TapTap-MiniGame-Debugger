import { LogCollector, LogFilter, LogExporter, LogStats } from '../src/modules/logger';
import { PerformanceCollector, PerformanceAnalyzer, PerformanceReporter } from '../src/modules/performance';
import { NetworkInterceptor, NetworkRecorder, NetworkReplay } from '../src/modules/network';
import { WebSocketClient, MessageHandler, Protocol } from '../src/communication';
import { ErrorHandler } from '../src/errors';
import { LogLevel, MessageType } from '../src/types';

describe('Core Module Integration', () => {
  test('All modules should be exported correctly', () => {
    expect(LogCollector).toBeDefined();
    expect(PerformanceCollector).toBeDefined();
    expect(NetworkInterceptor).toBeDefined();
    expect(WebSocketClient).toBeDefined();
    expect(ErrorHandler).toBeDefined();
  });

  test('Modules should work together', () => {
    const logCollector = new LogCollector();
    const perfCollector = new PerformanceCollector();
    const networkRecorder = new NetworkRecorder();
    const errorHandler = new ErrorHandler();

    const logMessage = Protocol.createLogMessage({
      level: LogLevel.INFO,
      message: 'Test'
    }, 'session-1');

    const perfMessage = Protocol.createPerformanceMessage({
      fps: 60
    }, 'session-1');

    expect(logMessage.type).toBe(MessageType.LOG_ENTRY);
    expect(perfMessage.type).toBe(MessageType.PERFORMANCE_UPDATE);
  });
});