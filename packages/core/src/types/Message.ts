export enum MessageType {
  LOG_ENTRY = 'log_entry',
  LOG_QUERY = 'log_query',
  LOG_FILTER = 'log_filter',
  PERFORMANCE_UPDATE = 'performance_update',
  PERFORMANCE_ALERT = 'performance_alert',
  NETWORK_REQUEST = 'network_request',
  NETWORK_RESPONSE = 'network_response',
  COMMAND_START = 'command_start',
  COMMAND_STOP = 'command_stop',
  COMMAND_REPLAY = 'command_replay',
  STATUS_SYNC = 'status_sync',
  HEARTBEAT = 'heartbeat'
}

export interface Message {
  type: MessageType;
  payload: any;
  timestamp: number;
  sessionId: string;
}

export interface HeartbeatMessage extends Message {
  type: MessageType.HEARTBEAT;
  payload: {
    status: 'alive' | 'dead';
    lastActivity: number;
  };
}