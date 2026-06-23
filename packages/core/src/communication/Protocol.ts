import { Message, MessageType } from '../types';

export class Protocol {
  static createLogMessage(log: any, sessionId: string): Message {
    return {
      type: MessageType.LOG_ENTRY,
      payload: log,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createPerformanceMessage(metrics: any, sessionId: string): Message {
    return {
      type: MessageType.PERFORMANCE_UPDATE,
      payload: metrics,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createNetworkMessage(request: any, sessionId: string): Message {
    return {
      type: MessageType.NETWORK_REQUEST,
      payload: request,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createCommandMessage(command: string, params: any, sessionId: string): Message {
    const typeMap: Record<string, MessageType> = {
      'start': MessageType.COMMAND_START,
      'stop': MessageType.COMMAND_STOP,
      'replay': MessageType.COMMAND_REPLAY
    };

    return {
      type: typeMap[command] || MessageType.STATUS_SYNC,
      payload: params,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createHeartbeatMessage(sessionId: string): Message {
    return {
      type: MessageType.HEARTBEAT,
      payload: {
        status: 'alive',
        lastActivity: Date.now()
      },
      timestamp: Date.now(),
      sessionId
    };
  }

  static parseMessage(data: string): Message {
    try {
      return JSON.parse(data) as Message;
    } catch (error) {
      throw new Error(`Failed to parse message: ${error}`);
    }
  }

  static validateMessage(message: Message): boolean {
    return (
      message.type !== undefined &&
      message.payload !== undefined &&
      message.timestamp !== undefined &&
      message.sessionId !== undefined
    );
  }
}