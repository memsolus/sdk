export interface UsageLimit {
  readonly used: number;
  readonly limit: number;
  readonly projectedEndOfCycle: number;
  readonly risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface TokensUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly processingInputTokens: number;
  readonly processingOutputTokens: number;
  readonly total: number;
  readonly limit: number | null;
  readonly projectedEndOfCycle: number;
  readonly risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface CycleInfo {
  readonly start: string;
  readonly end: string;
  readonly daysElapsed: number;
  readonly daysTotal: number;
}

export interface PlanSummary {
  readonly name: string;
  readonly tier: string;
}

export interface Usage {
  readonly plan: PlanSummary;
  readonly memories: UsageLimit;
  readonly requests: UsageLimit;
  readonly tokens?: TokensUsage;
  readonly cycle: CycleInfo;
}
