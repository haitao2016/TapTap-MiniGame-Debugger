import { NetworkRequest, NetworkFilterOptions, NetworkStats } from '../../types';

export class NetworkRecorder {
  private requests: NetworkRequest[] = [];
  private maxRequests: number = 1000;

  record(request: NetworkRequest): void {
    if (this.requests.length >= this.maxRequests) {
      this.requests.shift();
    }
    this.requests.push(request);
  }

  getAllRequests(): NetworkRequest[] {
    return [...this.requests];
  }

  getRequestsByFilter(options: NetworkFilterOptions): NetworkRequest[] {
    let filtered = [...this.requests];

    if (options.url) {
      filtered = filtered.filter(r => options.url!.some(u => r.url.includes(u)));
    }

    if (options.method) {
      filtered = filtered.filter(r => options.method!.includes(r.method));
    }

    if (options.status) {
      filtered = filtered.filter(r => options.status!.includes(r.status));
    }

    if (options.startTime) {
      filtered = filtered.filter(r => r.timestamp >= options.startTime!);
    }

    if (options.endTime) {
      filtered = filtered.filter(r => r.timestamp <= options.endTime!);
    }

    return filtered;
  }

  getStats(): NetworkStats {
    const total = this.requests.length;
    const success = this.requests.filter(r => r.status >= 200 && r.status < 300).length;
    const failed = this.requests.filter(r => r.status === 0 || r.status >= 400).length;

    const durations = this.requests.map(r => r.duration);
    const averageDuration = durations.length > 0
      ? durations.reduce((sum, d) => sum + d, 0) / durations.length
      : 0;
    const maxDuration = Math.max(...durations, 0);

    return {
      total,
      success,
      failed,
      averageDuration,
      maxDuration
    };
  }

  clear(): void {
    this.requests = [];
  }

  setMaxRequests(max: number): void {
    this.maxRequests = max;
  }
}