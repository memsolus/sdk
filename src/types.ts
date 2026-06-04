// ─── Enums ───────────────────────────────────────────────────────────────────

export enum MemoryLayer {
  TASK = 'TASK',
  RAW = 'RAW',
}

export enum MemoryPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum MemoryStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
}

export enum EntityType {
  PERSON = 'PERSON',
  ORGANIZATION = 'ORGANIZATION',
  PLACE = 'PLACE',
  THING = 'THING',
}

export enum FeedbackSignal {
  POSITIVE = 'POSITIVE',
  NEGATIVE = 'NEGATIVE',
  NEUTRAL = 'NEUTRAL',
}

export enum SearchMode {
  HYBRID = 'hybrid',
  SEMANTIC = 'semantic',
  KEYWORD = 'keyword',
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  readonly data: readonly T[];
  readonly meta: {
    readonly total: number;
    readonly page: number;
    readonly pageSize: number;
    readonly totalPages: number;
  };
}

// ─── Client Config ────────────────────────────────────────────────────────────

export interface RetryConfig {
  readonly maxAttempts: number;
  readonly backoffMs: number;
  readonly retryOn: readonly number[];
}

export interface MemsolusClientConfig {
  readonly apiKey: string;
  readonly workspaceId?: string;
  readonly baseUrl?: string;
  readonly timeout?: number;
  readonly retry?: Partial<RetryConfig>;
}
