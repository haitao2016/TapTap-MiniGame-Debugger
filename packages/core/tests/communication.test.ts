import { WebSocketClient } from '../../src/communication/WebSocketClient';
import { MessageHandler } from '../../src/communication/MessageHandler';
import { Message, MessageType } from '../../src/types';

describe('Communication Module', () => {
  let client: WebSocketClient;
  let handler: MessageHandler;

  beforeEach(() => {
    client = new WebSocketClient();
    handler = new MessageHandler();
  });

  test('MessageHandler should handle messages', () => {
    const message: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { test: 'data' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    handler.handle(message);
    expect(handler.getMessageCount()).toBe(1);
  });

  test('MessageHandler should route messages by type', () => {
    const logMessage: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { level: 'info', message: 'test' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    const perfMessage: Message = {
      type: MessageType.PERFORMANCE_UPDATE,
      payload: { fps: 60 },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };

    const logHandler = jest.fn();
    const perfHandler = jest.fn();

    handler.registerHandler(MessageType.LOG_ENTRY, logHandler);
    handler.registerHandler(MessageType.PERFORMANCE_UPDATE, perfHandler);

    handler.handle(logMessage);
    handler.handle(perfMessage);

    expect(logHandler).toHaveBeenCalled();
    expect(perfHandler).toHaveBeenCalled();
  });
});