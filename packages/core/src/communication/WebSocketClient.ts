import WebSocket from 'ws';
import { Message, MessageType } from '../types';

export interface ConnectionOptions {
  url: string;
  reconnect?: boolean;
  maxReconnectAttempts?: number;
  reconnectInterval?: number;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectInterval = 1000;
  private shouldReconnect = true;
  private messageQueue: Message[] = [];

  connect(options: ConnectionOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.maxReconnectAttempts = options.maxReconnectAttempts || 3;
      this.reconnectInterval = options.reconnectInterval || 1000;
      this.shouldReconnect = options.reconnect !== false;

      this.ws = new WebSocket(options.url);

      this.ws.on('open', () => {
        this.reconnectAttempts = 0;
        this.flushMessageQueue();
        resolve();
      });

      this.ws.on('error', (error) => {
        reject(error);
      });

      this.ws.on('close', () => {
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => {
            this.connect(options);
          }, this.reconnectInterval);
        }
      });
    });
  }

  send(message: Message): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      this.messageQueue.push(message);
    }
  }

  onMessage(callback: (message: Message) => void): void {
    if (this.ws) {
      this.ws.on('message', (data: WebSocket.Data) => {
        try {
          const message = JSON.parse(data.toString()) as Message;
          callback(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      });
    }
  }

  close(): void {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
    }
  }

  isConnected(): boolean {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  startHeartbeat(interval: number = 30000): void {
    setInterval(() => {
      if (this.isConnected()) {
        this.send({
          type: MessageType.HEARTBEAT,
          payload: { status: 'alive', lastActivity: Date.now() },
          timestamp: Date.now(),
          sessionId: 'debugger'
        });
      }
    }, interval);
  }
}