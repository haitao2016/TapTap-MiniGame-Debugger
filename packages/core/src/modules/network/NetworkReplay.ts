import { NetworkRequest } from '../../types';

export class NetworkReplay {
  async replay(request: NetworkRequest): Promise<NetworkRequest> {
    const startTime = Date.now();

    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body
      });

      const endTime = Date.now();
      const responseText = await response.text();

      return {
        ...request,
        id: `replay-${request.id}`,
        status: response.status,
        duration: endTime - startTime,
        timestamp: startTime,
        response: responseText
      };
    } catch (error) {
      const endTime = Date.now();
      return {
        ...request,
        id: `replay-${request.id}`,
        status: 0,
        duration: endTime - startTime,
        timestamp: startTime,
        error: error.toString()
      };
    }
  }

  async replayMultiple(requests: NetworkRequest[]): Promise<NetworkRequest[]> {
    return Promise.all(requests.map(r => this.replay(r)));
  }

  mockResponse(request: NetworkRequest, mockData: any): NetworkRequest {
    return {
      ...request,
      id: `mock-${request.id}`,
      status: 200,
      response: mockData,
      duration: 0,
      timestamp: Date.now()
    };
  }
}