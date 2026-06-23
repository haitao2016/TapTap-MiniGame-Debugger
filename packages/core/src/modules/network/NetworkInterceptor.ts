import { NetworkRequest } from '../../types';

export interface InterceptorCallback {
  (request: NetworkRequest): void;
}

export class NetworkInterceptor {
  private callbacks: InterceptorCallback[] = [];
  private originalFetch: typeof fetch | null = null;
  private originalXHR: typeof XMLHttpRequest | null = null;

  startInterception(): void {
    this.originalFetch = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const startTime = Date.now();
      try {
        const response = await this.originalFetch!(input, init);
        const endTime = Date.now();

        const request: NetworkRequest = {
          id: this.generateId(),
          url: input.toString(),
          method: init?.method || 'GET',
          headers: this.parseHeaders(init?.headers),
          body: init?.body,
          status: response.status,
          duration: endTime - startTime,
          timestamp: startTime
        };

        this.notifyCallbacks(request);
        return response;
      } catch (error) {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: this.generateId(),
          url: input.toString(),
          method: init?.method || 'GET',
          headers: this.parseHeaders(init?.headers),
          body: init?.body,
          status: 0,
          duration: endTime - startTime,
          timestamp: startTime,
          error: error.toString()
        };
        this.notifyCallbacks(request);
        throw error;
      }
    };

    this.interceptXHR();
  }

  stopInterception(): void {
    if (this.originalFetch) {
      window.fetch = this.originalFetch;
    }
    if (this.originalXHR) {
      window.XMLHttpRequest = this.originalXHR;
    }
  }

  addCallback(callback: InterceptorCallback): void {
    this.callbacks.push(callback);
  }

  removeCallback(callback: InterceptorCallback): void {
    this.callbacks = this.callbacks.filter(cb => cb !== callback);
  }

  private interceptXHR(): void {
    this.originalXHR = window.XMLHttpRequest;
    const self = this;

    window.XMLHttpRequest = function() {
      const xhr = new self.originalXHR!();
      const startTime = Date.now();

      xhr.addEventListener('load', function() {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: self.generateId(),
          url: xhr.responseURL,
          method: xhr._method || 'GET',
          headers: self.parseXHRHeaders(xhr),
          status: xhr.status,
          duration: endTime - startTime,
          timestamp: startTime,
          response: xhr.responseText
        };
        self.notifyCallbacks(request);
      });

      xhr.addEventListener('error', function() {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: self.generateId(),
          url: xhr._url || '',
          method: xhr._method || 'GET',
          headers: {},
          status: 0,
          duration: endTime - startTime,
          timestamp: startTime,
          error: 'Network error'
        };
        self.notifyCallbacks(request);
      });

      const originalOpen = xhr.open;
      xhr.open = function(method: string, url: string) {
        xhr._method = method;
        xhr._url = url;
        return originalOpen.apply(xhr, arguments as any);
      };

      return xhr;
    } as any;
  }

  private notifyCallbacks(request: NetworkRequest): void {
    this.callbacks.forEach(callback => callback(request));
  }

  private generateId(): string {
    return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private parseHeaders(headers?: HeadersInit): Record<string, string> {
    if (!headers) return {};
    if (headers instanceof Headers) {
      const result: Record<string, string> = {};
      headers.forEach((value, key) => {
        result[key] = value;
      });
      return result;
    }
    return headers as Record<string, string>;
  }

  private parseXHRHeaders(xhr: XMLHttpRequest): Record<string, string> {
    const headers: Record<string, string> = {};
    const headerString = xhr.getAllResponseHeaders();
    if (headerString) {
      const headerPairs = headerString.split('\u000d\u000a');
      for (let i = 0; i < headerPairs.length; i++) {
        const headerPair = headerPairs[i];
        const index = headerPair.indexOf('\u0020\u0020');
        if (index > 0) {
          const key = headerPair.substring(0, index);
          const value = headerPair.substring(index + 2);
          headers[key] = value;
        }
      }
    }
    return headers;
  }
}