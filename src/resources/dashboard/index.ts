import type { HttpClient } from '../../http.js';
import type { DashboardSummary } from './types.js';

const DEFAULT_DAYS = 30;

export class DashboardResource {
  constructor(private readonly http: HttpClient) {}

  async summary(input?: { readonly days?: number }): Promise<DashboardSummary> {
    const days = input?.days ?? DEFAULT_DAYS;
    return this.http.get<DashboardSummary>('/v1/dashboard/summary', { days });
  }
}
