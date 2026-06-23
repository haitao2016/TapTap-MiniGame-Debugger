import WebSocket, { WebSocketServer as WSServer } from 'ws';
import { Message, MessageType } from '@taptap/debugger-core';

export class WebSocketServer {
  private server: WSServer | null = null;
  private clients: Set<WebSocket> = new Set();
  private isRunningFlag = false;

  start(port: number): void {
    this.server = new WSServer({ port });

    this.server.on('connection', (ws: WebSocket) => {
      this.clients.add(ws);

      ws.on('message', (data: WebSocket.Data) => {
        this.handleMessage(ws, data);
      });

      ws.on('close', () => {
        this.clients.delete(ws);
      });

      this.sendWelcomeMessage(ws);
    });

    this.isRunningFlag = true;
    console.log(`Debugger SDK WebSocket server started on port ${port}`);
  }

  stop(): void {
    if (this.server) {
      this.clients.forEach(client => client.close());
      this.server.close();
      this.server = null;
    }
    this.isRunningFlag = false;
  }

  isRunning(): boolean {
    return this.isRunningFlag;
  }

  broadcast(message: Message): void {
    const data = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  sendToClient(ws: WebSocket, message: Message): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }

  private handleMessage(ws: WebSocket, data: WebSocket.Data): void {
    try {
      const message = JSON.parse(data.toString()) as Message;

      if (message.type === MessageType.HEARTBEAT) {
        this.sendToClient(ws, {
          type: MessageType.HEARTBEAT,
          payload: { status: 'alive', lastActivity: Date.now() },
          timestamp: Date.now(),
          sessionId: 'sdk-server'
        });
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  }

  private sendWelcomeMessage(ws: WebSocket): void {
    this.sendToClient(ws, {
      type: MessageType.STATUS_SYNC,
      payload: {
        status: 'connected',
        version: '1.0.0',
        timestamp: Date.now()
      },
      timestamp: Date.now(),
      sessionId: 'sdk-server'
    });
  }
}