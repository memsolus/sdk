// Client
export { MemsolusClient } from './client.js';

// Errors
export {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  GoneError,
  MemsolusError,
  NetworkError,
  NotFoundError,
  QuotaExceededError,
  RateLimitError,
  ServiceUnavailableError,
  TimeoutError,
  UnauthorizedError,
  ValidationError,
} from '_errors';

// Resources + resource types
export * from '_resources/index.js';

// SDK-level types (enums, pagination, config)
export type {
  MemsolusClientConfig,
  PaginatedResult,
  RetryConfig,
} from '_types';

export {
  EntityType,
  FeedbackSignal,
  MemoryLayer,
  MemoryPriority,
  MemoryStatus,
  SearchMode,
} from '_types';
