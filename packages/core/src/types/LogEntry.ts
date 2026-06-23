export enum LogLevel {
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  DEBUG = 'debug'
}

export interface LogEntry {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  source: string;
  stack?: string;
  metadata?: Record<string, any>;
}

export interface LogFilterOptions {
  level?: LogLevel | LogLevel[];
  startTime?: number;
  endTime?: number;
  keywords?: string[];
  source?: string[];
}

export interface LogStats {
  total: number;
  byLevel: Record<LogLevel, number>;
  errors: number;
  warnings: number;
}