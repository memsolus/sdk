interface ErrorOptions {
  readonly code?: string;
  readonly requestMethod?: string;
  readonly requestPath?: string;
  readonly responseBody?: Record<string, unknown>;
}

export class MemsolusError extends Error {
  readonly statusCode: number;
  readonly code: string | undefined;
  readonly requestMethod: string | undefined;
  readonly requestPath: string | undefined;
  readonly responseBody: Record<string, unknown> | undefined;

  constructor(message: string, statusCode: number, code?: string, options?: ErrorOptions) {
    super(message);
    this.name = 'MemsolusError';
    this.statusCode = statusCode;
    this.code = options?.code ?? code;
    this.requestMethod = options?.requestMethod;
    this.requestPath = options?.requestPath;
    this.responseBody = options?.responseBody;

    // Preserve prototype chain for instanceof checks
    Object.setPrototypeOf(this, new.target.prototype);

    if ('captureStackTrace' in Error && typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }
}

export class NotFoundError extends MemsolusError {
  override readonly statusCode = 404;

  constructor(message = 'Resource not found', code?: string, options?: ErrorOptions) {
    super(message, 404, code, options);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends MemsolusError {
  override readonly statusCode = 422;
  readonly fieldErrors: readonly string[];

  constructor(message = 'Validation failed', code?: string, fieldErrors?: readonly string[], options?: ErrorOptions) {
    super(message, 422, code, options);
    this.name = 'ValidationError';
    this.fieldErrors = fieldErrors ?? [];
  }
}

export class RateLimitError extends MemsolusError {
  override readonly statusCode = 429;
  readonly retryAfter: number;

  constructor(message = 'Rate limit exceeded', retryAfter = 60, code?: string, options?: ErrorOptions) {
    super(message, 429, code, options);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class UnauthorizedError extends MemsolusError {
  override readonly statusCode = 401;

  constructor(message = 'Unauthorized', code?: string, options?: ErrorOptions) {
    super(message, 401, code, options);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends MemsolusError {
  override readonly statusCode = 403;

  constructor(message = 'Forbidden', code?: string, options?: ErrorOptions) {
    super(message, 403, code, options);
    this.name = 'ForbiddenError';
  }
}

/**
 * 400 — Bad Request. Input inválido, parâmetro malformado.
 */
export class BadRequestError extends MemsolusError {
  override readonly statusCode = 400;

  constructor(message = 'Bad request', code?: string, options?: ErrorOptions) {
    super(message, 400, code, options);
    this.name = 'BadRequestError';
  }
}

/**
 * 409 — Conflict. Recurso duplicado, estado conflitante.
 * Ex: DUPLICATE_MEMORY, MEMORY_NOT_PROMOTABLE
 */
export class ConflictError extends MemsolusError {
  override readonly statusCode = 409;

  constructor(message = 'Conflict', code?: string, options?: ErrorOptions) {
    super(message, 409, code, options);
    this.name = 'ConflictError';
  }
}

/**
 * 410 — Gone. Recurso expirado ou removido permanentemente.
 * Ex: MEMORY_EXPIRED, EXPORT_EXPIRED
 */
export class GoneError extends MemsolusError {
  override readonly statusCode = 410;

  constructor(message = 'Gone', code?: string, options?: ErrorOptions) {
    super(message, 410, code, options);
    this.name = 'GoneError';
  }
}

/**
 * 429 — Quota exceeded. Diferente de rate limit simples.
 * Carrega resource, limit e used para o dev saber quanto consumiu.
 */
export class QuotaExceededError extends RateLimitError {
  readonly resource: string | undefined;
  readonly limit: number;
  readonly used: number;

  constructor(
    message = 'Quota exceeded',
    retryAfter = 60,
    limit: number,
    used: number,
    resource?: string,
    code?: string,
    options?: ErrorOptions,
  ) {
    super(message, retryAfter, code, options);
    this.name = 'QuotaExceededError';
    this.limit = limit;
    this.used = used;
    this.resource = resource;
  }
}

/**
 * 503 — Service Unavailable. Provider ou serviço externo indisponível.
 */
export class ServiceUnavailableError extends MemsolusError {
  override readonly statusCode = 503;

  constructor(message = 'Service unavailable', code?: string, options?: ErrorOptions) {
    super(message, 503, code, options);
    this.name = 'ServiceUnavailableError';
  }
}

/**
 * Timeout — request excedeu o tempo limite configurado.
 * Distinto de network error.
 */
export class TimeoutError extends MemsolusError {
  override readonly statusCode = 0;

  constructor(message: string, options?: ErrorOptions) {
    super(message, 0, undefined, options);
    this.name = 'TimeoutError';
  }
}

/**
 * Network — falha de conexão, DNS, etc. Sem resposta HTTP.
 */
export class NetworkError extends MemsolusError {
  override readonly statusCode = 0;

  constructor(message: string, options?: ErrorOptions) {
    super(message, 0, undefined, options);
    this.name = 'NetworkError';
  }
}
