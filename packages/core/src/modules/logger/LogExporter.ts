import { LogEntry } from '../../types';

export class LogExporter {
  exportToJSON(logs: LogEntry[]): string {
    return JSON.stringify(logs, null, 2);
  }

  exportToCSV(logs: LogEntry[]): string {
    const headers = ['id', 'timestamp', 'level', 'message', 'source', 'stack'];
    const rows = logs.map(log =>
      [
        log.id,
        log.timestamp,
        log.level,
        log.message,
        log.source,
        log.stack || ''
      ].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  }

  exportToTXT(logs: LogEntry[]): string {
    return logs.map(log =>
      `[${new Date(log.timestamp).toISOString()}] [${log.level}] ${log.source}: ${log.message}${log.stack ? '\n' + log.stack : ''}`
    ).join('\n\n');
  }

  download(content: string, filename: string, format: 'json' | 'csv' | 'txt'): void {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }
}