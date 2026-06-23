export enum ErrorType {
  CONNECTION_ERROR = 'connection_error',
  DATA_PARSE_ERROR = 'data_parse_error',
  SDK_INTEGRATION_ERROR = 'sdk_integration_error',
  PERMISSION_ERROR = 'permission_error',
  PERFORMANCE_ERROR = 'performance_error',
  NETWORK_ERROR = 'network_error'
}

export interface DebuggerError {
  type: ErrorType;
  message: string;
  stack?: string;
  recoverable: boolean;
  action?: string;
  timestamp?: number;
  context?: Record<string, any>;
}

export interface ErrorLog {
  error: DebuggerError;
  timestamp: number;
  handled: boolean;
  recoveryAttempted: boolean;
  recoverySuccess?: boolean;
}