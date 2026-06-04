import type { HttpClient } from '../../http.js';
import type { CycleInfo, TokensUsage, Usage, UsageLimit } from './types.js';

interface RawUsageLimit {
  readonly used: number;
  readonly limit: number;
  readonly projected_end_of_cycle: number;
  readonly risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface RawTokensUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly processingInputTokens: number;
  readonly processingOutputTokens: number;
  readonly total: number;
  readonly limit: number | null;
  readonly projected_end_of_cycle: number;
  readonly risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface RawCycleInfo {
  readonly start: string;
  readonly end: string;
  readonly days_elapsed: number;
  readonly days_total: number;
}

interface RawUsage {
  readonly memories: RawUsageLimit;
  readonly requests: RawUsageLimit;
  readonly tokens?: RawTokensUsage;
  readonly cycle: RawCycleInfo;
}

interface RawPlanSummary {
  readonly name: string;
  readonly tier: string;
}

interface RawSubscriptionResponse {
  readonly plan: RawPlanSummary;
  readonly usage: RawUsage;
}

function mapUsageLimit(raw: RawUsageLimit): UsageLimit {
  return {
    used: raw.used,
    limit: raw.limit,
    projectedEndOfCycle: raw.projected_end_of_cycle,
    risk: raw.risk,
  };
}

function mapTokensUsage(raw: RawTokensUsage): TokensUsage {
  return {
    inputTokens: raw.inputTokens,
    outputTokens: raw.outputTokens,
    processingInputTokens: raw.processingInputTokens,
    processingOutputTokens: raw.processingOutputTokens,
    total: raw.total,
    limit: raw.limit,
    projectedEndOfCycle: raw.projected_end_of_cycle,
    risk: raw.risk,
  };
}

function mapCycleInfo(raw: RawCycleInfo): CycleInfo {
  return {
    start: raw.start,
    end: raw.end,
    daysElapsed: raw.days_elapsed,
    daysTotal: raw.days_total,
  };
}

export class UsageResource {
  constructor(private readonly http: HttpClient) {}

  async get(): Promise<Usage> {
    const response = await this.http.get<RawSubscriptionResponse>('/v1/me/subscription');

    const usage: Usage = {
      plan: response.plan,
      memories: mapUsageLimit(response.usage.memories),
      requests: mapUsageLimit(response.usage.requests),
      cycle: mapCycleInfo(response.usage.cycle),
    };

    if (response.usage.tokens !== undefined) {
      return {
        ...usage,
        tokens: mapTokensUsage(response.usage.tokens),
      };
    }

    return usage;
  }
}
