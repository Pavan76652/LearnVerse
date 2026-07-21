export type HealthStatus = 'ok' | 'degraded' | 'error';

export interface ServiceHealth {
  status: HealthStatus;
  version: string;
  uptime: number;
  timestamp: string;
}
