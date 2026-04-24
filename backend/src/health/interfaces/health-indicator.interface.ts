export interface HealthCheckResult {
  status: 'up' | 'down';
  duration?: number;
  details?: Record<string, unknown>;
}

export interface HealthIndicator {
  name: string;
  check(): Promise<HealthCheckResult>;
}
