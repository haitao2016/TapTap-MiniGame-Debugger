import { LogEntry, LogLevel } from '../src/types/LogEntry';
import { PerformanceMetrics } from '../src/types/PerformanceMetrics';
import { NetworkRequest } from '../src/types/NetworkRequest';
import { Message, MessageType } from '../src/types/Message';

describe('Type Definitions', () => {
  test('LogEntry should have correct structure', () => {
    const log: LogEntry = {
      id: 'test-1',
      timestamp: Date.now(),
      level: LogLevel.INFO,
      message: 'Test message',
      source: 'test.ts'
    };
    expect(log.id).toBeDefined();
    expect(log.level).toBe(LogLevel.INFO);
  });

  test('PerformanceMetrics should have correct structure', () => {
    const metrics: PerformanceMetrics = {
      fps: 60,
      memory: {
        used: 100,
        total: 200,
        limit: 500
      },
      cpu: 30,
      renderTime: 16,
      networkLatency: 50,
      timestamp: Date.now()
    };
    expect(metrics.fps).toBe(60);
    expect(metrics.memory.used).toBe(100);
  });

  test('NetworkRequest should have correct structure', () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://api.example.com',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    expect(request.url).toBeDefined();
    expect(request.method).toBe('GET');
  });

  test('Message should have correct structure', () => {
    const message: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { test: 'data' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    expect(message.type).toBe(MessageType.LOG_ENTRY);
  });
});