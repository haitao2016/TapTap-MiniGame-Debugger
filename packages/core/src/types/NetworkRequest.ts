export interface NetworkRequest {
  id: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers: Record<string, string>;
  body?: any;
  response?: any;
  status: number;
  duration: number;
  timestamp: number;
  error?: string;
}

export interface NetworkFilterOptions {
  url?: string[];
  method?: string[];
  status?: number[];
  startTime?: number;
  endTime?: number;
}

export interface NetworkStats {
  total: number;
  success: number;
  failed: number;
  averageDuration: number;
  maxDuration: number;
}