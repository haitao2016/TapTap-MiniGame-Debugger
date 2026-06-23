import { Message, MessageType, Protocol } from '@taptap/debugger-core';
import { WebSocketServer } from './WebSocketServer';

export class DataTransmitter {
  private server: WebSocketServer | null = null;
  private transmitCount = 0;
  private sessionId = 'game-sdk';

  setServer(server: WebSocketServer): void {
    this.server = server;
  }

  setSessionId(id: string): void {
    this.sessionId = id;
  }

  transmitLog(log: any): void {
    const message = Protocol.createLogMessage(log, this.sessionId);
    this.transmit(message);
  }

  transmitPerformance(metrics: any): void {
    const message = Protocol.createPerformanceMessage(metrics, this.sessionId);
    this.transmit(message);
  }

  transmitNetwork(request: any): void {
    const message = Protocol.createNetworkMessage(request, this.sessionId);
    this.transmit(message);
  }

  transmit(message: Message): void {
    if (this.server) {
      this.server.broadcast(message);
      this.transmitCount++;
    }
  }

  getTransmitCount(): number {
    return this.transmitCount;
  }

  resetCount(): void {
    this.transmitCount = 0;
  }
}