import { NetworkInterceptor } from '../../src/modules/network/NetworkInterceptor';
import { NetworkRecorder } from '../../src/modules/network/NetworkRecorder';
import { NetworkReplay } from '../../src/modules/network/NetworkReplay';
import { NetworkRequest } from '../../src/types';

describe('Network Module', () => {
  let interceptor: NetworkInterceptor;
  let recorder: NetworkRecorder;
  let replay: NetworkReplay;

  beforeEach(() => {
    interceptor = new NetworkInterceptor();
    recorder = new NetworkRecorder();
    replay = new NetworkReplay();
  });

  test('NetworkRecorder should record requests', () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://api.example.com',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    recorder.record(request);
    expect(recorder.getAllRequests()).toHaveLength(1);
  });

  test('NetworkRecorder should calculate stats', () => {
    const requests: NetworkRequest[] = [
      { id: '1', url: 'url1', method: 'GET', headers: {}, status: 200, duration: 100, timestamp: 1000 },
      { id: '2', url: 'url2', method: 'POST', headers: {}, status: 500, duration: 200, timestamp: 2000 }
    ];
    requests.forEach(r => recorder.record(r));
    const stats = recorder.getStats();
    expect(stats.total).toBe(2);
    expect(stats.success).toBe(1);
    expect(stats.failed).toBe(1);
  });

  test('NetworkReplay should replay request', async () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://httpbin.org/get',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    const result = await replay.replay(request);
    expect(result.status).toBeDefined();
  });
});