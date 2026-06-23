import { DebuggerError, ErrorType, ErrorLog } from './ErrorTypes';

export class ErrorHandler {
  private errorLogs: ErrorLog[] = [];
  private maxLogs = 100;
  private recoveryStrategies: Map<ErrorType, (error: DebuggerError) => string> = new Map();

  constructor() {
    this.initRecoveryStrategies();
  }

  handle(error: DebuggerError): void {
    const log: ErrorLog = {
      error: {
        ...error,
        timestamp: error.timestamp || Date.now()
      },
      timestamp: Date.now(),
      handled: false,
      recoveryAttempted: false
    };

    if (this.errorLogs.length >= this.maxLogs) {
      this.errorLogs.shift();
    }
    this.errorLogs.push(log);

    if (error.recoverable) {
      this.attemptRecovery(error, log);
    }

    log.handled = true;
  }

  getErrorCount(): number {
    return this.errorLogs.length;
  }

  getErrorLogs(): ErrorLog[] {
    return [...this.errorLogs];
  }

  getRecoveryAction(error: DebuggerError): string | undefined {
    const strategy = this.recoveryStrategies.get(error.type);
    return strategy ? strategy(error) : error.action;
  }

  clearLogs(): void {
    this.errorLogs = [];
  }

  private attemptRecovery(error: DebuggerError, log: ErrorLog): void {
    const action = this.getRecoveryAction(error);
    if (action) {
      log.recoveryAttempted = true;
      console.log(`Attempting recovery: ${action}`);
      log.recoverySuccess = true;
    }
  }

  private initRecoveryStrategies(): void {
    this.recoveryStrategies.set(ErrorType.CONNECTION_ERROR, (error) => {
      return 'Retry WebSocket connection (max 3 attempts)';
    });

    this.recoveryStrategies.set(ErrorType.DATA_PARSE_ERROR, (error) => {
      return 'Log raw data and continue processing';
    });

    this.recoveryStrategies.set(ErrorType.SDK_INTEGRATION_ERROR, (error) => {
      return 'Check SDK version and provide integration guide';
    });

    this.recoveryStrategies.set(ErrorType.PERMISSION_ERROR, (error) => {
      return 'Request user authorization';
    });

    this.recoveryStrategies.set(ErrorType.PERFORMANCE_ERROR, (error) => {
      return 'Reduce monitoring frequency or disable heavy features';
    });

    this.recoveryStrategies.set(ErrorType.NETWORK_ERROR, (error) => {
      return 'Retry request or use cached data';
    });
  }
}