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
} from './errors.js';

// Resources + resource types
export * from './resources/index.js';

// SDK-level types (enums, pagination, config)
export type {
  MemsolusClientConfig,
  PaginatedResult,
  RetryConfig,
} from './types.js';

export {
  EntityType,
  FeedbackSignal,
  MemoryLayer,
  MemoryPriority,
  MemoryStatus,
  SearchMode,
} from './types.js';
