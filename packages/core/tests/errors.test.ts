import { ErrorHandler } from '../../src/errors/ErrorHandler';
import { ErrorType, DebuggerError } from '../../src/errors/ErrorTypes';

describe('Error Handler', () => {
  let handler: ErrorHandler;

  beforeEach(() => {
    handler = new ErrorHandler();
  });

  test('ErrorHandler should handle connection error', () => {
    const error: DebuggerError = {
      type: ErrorType.CONNECTION_ERROR,
      message: 'WebSocket connection failed',
      recoverable: true,
      action: 'Retry connection'
    };
    handler.handle(error);
    expect(handler.getErrorCount()).toBe(1);
  });

  test('ErrorHandler should provide recovery actions', () => {
    const error: DebuggerError = {
      type: ErrorType.DATA_PARSE_ERROR,
      message: 'Invalid JSON',
      recoverable: true,
      action: 'Skip and continue'
    };
    const action = handler.getRecoveryAction(error);
    expect(action).toBeDefined();
  });

  test('ErrorHandler should log errors', () => {
    const error: DebuggerError = {
      type: ErrorType.SDK_INTEGRATION_ERROR,
      message: 'SDK version mismatch',
      recoverable: false
    };
    handler.handle(error);
    const logs = handler.getErrorLogs();
    expect(logs.length).toBe(1);
  });
});