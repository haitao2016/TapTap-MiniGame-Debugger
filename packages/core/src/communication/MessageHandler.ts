import { Message, MessageType } from '../types';

export interface MessageCallback {
  (message: Message): void;
}

export class MessageHandler {
  private handlers: Map<MessageType, MessageCallback[]> = new Map();
  private messageCount = 0;
  private messageHistory: Message[] = [];
  private maxHistory = 100;

  registerHandler(type: MessageType, callback: MessageCallback): void {
    const existing = this.handlers.get(type) || [];
    existing.push(callback);
    this.handlers.set(type, existing);
  }

  unregisterHandler(type: MessageType, callback: MessageCallback): void {
    const existing = this.handlers.get(type) || [];
    this.handlers.set(type, existing.filter(cb => cb !== callback));
  }

  handle(message: Message): void {
    this.messageCount++;
    this.addToHistory(message);

    const handlers = this.handlers.get(message.type);
    if (handlers) {
      handlers.forEach(callback => callback(message));
    }

    const defaultHandlers = this.handlers.get(MessageType.STATUS_SYNC);
    if (defaultHandlers && message.type !== MessageType.STATUS_SYNC) {
      defaultHandlers.forEach(callback => callback(message));
    }
  }

  getMessageCount(): number {
    return this.messageCount;
  }

  getMessageHistory(): Message[] {
    return [...this.messageHistory];
  }

  clearHistory(): void {
    this.messageHistory = [];
  }

  private addToHistory(message: Message): void {
    if (this.messageHistory.length >= this.maxHistory) {
      this.messageHistory.shift();
    }
    this.messageHistory.push(message);
  }
}