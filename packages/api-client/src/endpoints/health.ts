/**
 * Health check endpoint client.
 * TODO: Expand with version and service status checks if needed.
 */
import type { HealthStatus } from '@booking-platform/types';
import type { ApiClient } from '../client';

export function getHealth(client: ApiClient): Promise<HealthStatus> {
  return client.get<HealthStatus>('/api/v1/health');
}

