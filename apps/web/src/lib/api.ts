import { healthStatusSchema, type HealthStatus } from '@app/shared';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

/** Typed wrapper around the backend. Expands per phase (auth, problems, ...). */
export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${BASE_URL}/api/health/live`);
  if (!res.ok) {
    throw new Error(`Health request failed with status ${res.status}`);
  }
  return healthStatusSchema.parse(await res.json());
}
