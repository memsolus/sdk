export interface DashboardSummary {
  readonly totalMemories: number;
  readonly totalSearches: number;
  readonly totalTokens: number;
  readonly comparisonPeriod: {
    readonly memories: number;
    readonly searches: number;
    readonly tokens: number;
  };
  readonly days: number;
}
