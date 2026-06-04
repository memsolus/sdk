import type {
  FeedbackSignal,
  MemoryLayer,
  MemoryPriority,
  MemoryStatus,
  SearchMode,
} from '../../types.js';

export interface Memory {
  readonly id: string;
  readonly content: string;
  readonly userId?: string;
  readonly agentId?: string;
  readonly sessionId?: string;
  readonly layer: MemoryLayer;
  readonly priority: MemoryPriority;
  readonly status: MemoryStatus;
  readonly categories: readonly string[];
  readonly metadata?: Record<string, unknown>;
  readonly score?: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface MemoryEvent {
  readonly id: string;
  readonly memoryId: string;
  readonly type: string;
  readonly payload?: Record<string, unknown>;
  readonly createdAt: string;
}

export interface CreateMemoryInput {
  readonly content: string;
  readonly userId?: string;
  readonly agentId?: string;
  readonly sessionId?: string;
  readonly metadata?: Record<string, unknown>;
  readonly priority?: MemoryPriority;
  readonly categories?: readonly string[];
}

export interface SearchMemoriesInput {
  readonly query: string;
  readonly userId?: string;
  readonly limit?: number;
  readonly mode?: SearchMode;
}

export interface ListMemoriesInput {
  readonly userId?: string;
  readonly agentId?: string;
  readonly page?: number;
  readonly limit?: number;
  readonly layer?: MemoryLayer;
  readonly status?: MemoryStatus;
}

export interface UpdateMemoryInput {
  readonly id: string;
  readonly content?: string;
  readonly priority?: MemoryPriority;
}

export interface FeedbackInput {
  readonly id: string;
  readonly signal: FeedbackSignal;
  readonly comment?: string;
}

export interface SearchResult {
  readonly data: readonly Memory[];
  readonly meta: {
    readonly total: number;
    readonly mode: 'hybrid' | 'semantic' | 'keyword';
  };
}

