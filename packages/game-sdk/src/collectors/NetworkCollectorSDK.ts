import { NetworkRequest } from '@taptap/debugger-core';

export class NetworkCollectorSDK {
  private isRunning = false;
  private collectedRequests: NetworkRequest[] = [];
  private originalFetch: typeof fetch | null = null;
  private originalXHR: typeof XMLHttpRequest | null = null;
  private maxRequests = 1000;

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    this.interceptFetch();
    this.interceptXHR();
  }

  stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.originalFetch) {
      window.fetch = this.originalFetch;
    }
    if (this.originalXHR) {
      window.XMLHttpRequest = this.originalXHR;
    }
  }

  getCollectedRequests(): NetworkRequest[] {
    return [...this.collectedRequests];
  }

  clearRequests(): void {
    this.collectedRequests = [];
  }

  recordRequest(request: Partial<NetworkRequest>): void {
    const fullRequest: NetworkRequest = {
      id: `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url: request.url || '',
      method: request.method || 'GET',
      headers: request.headers || {},
      body: request.body,
      status: request.status || 0,
      duration: request.duration || 0,
      timestamp: request.timestamp || Date.now(),
      error: request.error
    };

    if (this.collectedRequests.length >= this.maxRequests) {
      this.collectedRequests.shift();
    }
    this.collectedRequests.push(fullRequest);
  }

  private interceptFetch(): void {
    this.originalFetch = window.fetch;
    const self = this;

    window.fetch = async function(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const startTime = Date.now();

      try {
        const response = await self.originalFetch!(input, init);
        const endTime = Date.now();

        self.recordRequest({
          url: input.toString(),
          method: init?.method || 'GET',
          headers: self.parseHeaders(init?.headers),
          body: init?.body,
          status: response.status,
          duration: endTime - startTime
        });

        return response;
      } catch (error) {
        const endTime = Date.now();

        self.recordRequest({
          url: input.toString(),
          method: init?.method || 'GET',
          headers: {},
          status: 0,
          duration: endTime - startTime,
          error: error.toString()
        });

        throw error;
      }
    };
  }

  private interceptXHR(): void {
    this.originalXHR = window.XMLHttpRequest;
    const self = this;

    window.XMLHttpRequest = function() {
      const xhr = new self.originalXHR!();
      const startTime = Date.now();
      let method = 'GET';
      let url = '';

      const originalOpen = xhr.open;
      xhr.open = function(m: string, u: string) {
        method = m;
        url = u;
        return originalOpen.apply(xhr, arguments as any);
      };

      xhr.addEventListener('load', function() {
        const endTime = Date.now();
        self.recordRequest({
          url: url || xhr.responseURL,
          method: method,
          status: xhr.status,
          duration: endTime - startTime,
          response: xhr.responseText
        });
      });

      xhr.addEventListener('error', function() {
        const endTime = Date.now();
        self.recordRequest({
          url: url,
          method: method,
          status: 0,
          duration: endTime - startTime,
          error: 'XHR error'
        });
      });

      return xhr;
    } as any;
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
}