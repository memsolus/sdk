import {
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
import type { RetryConfig } from './types.js';

export interface HttpClientConfig {
  readonly baseUrl: string;
  readonly apiKey: string;
  readonly workspaceId: string | undefined;
  readonly timeout: number;
  readonly retry: RetryConfig;
}

const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  GONE: 410,
  UNPROCESSABLE: 422,
  RATE_LIMITED: 429,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

interface ApiErrorBody {
  readonly message?: unknown;
  readonly error_code?: unknown;
  readonly limit?: unknown;
  readonly used?: unknown;
  readonly resource?: unknown;
  readonly [key: string]: unknown;
}

interface HttpErrorContext {
  readonly requestMethod: string;
  readonly requestPath: string;
  readonly responseBody: Record<string, unknown> | undefined;
}

function toErrorOptions(ctx: HttpErrorContext): { requestMethod: string; requestPath: string; responseBody?: Record<string, unknown> } {
  if (ctx.responseBody !== undefined) {
    return {
      requestMethod: ctx.requestMethod,
      requestPath: ctx.requestPath,
      responseBody: ctx.responseBody,
    };
  }
  return {
    requestMethod: ctx.requestMethod,
    requestPath: ctx.requestPath,
  };
}

export class HttpClient {
  private readonly config: HttpClientConfig;

  constructor(config: HttpClientConfig) {
    this.config = config;
  }

  get workspaceId(): string | undefined {
    return this.config.workspaceId;
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const url = this.buildUrl(path, params);
    return this.request<T>(url, { method: 'GET' }, path);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const url = this.buildUrl(path);
    const hasBody = body !== undefined;
    return this.request<T>(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: hasBody ? JSON.stringify(body) : null,
      },
      path,
    );
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const url = this.buildUrl(path);
    const hasBody = body !== undefined;
    return this.request<T>(
      url,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: hasBody ? JSON.stringify(body) : null,
      },
      path,
    );
  }

  async delete(path: string): Promise<void> {
    const url = this.buildUrl(path);
    await this.request<void>(url, { method: 'DELETE' }, path);
  }

  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const base = `${this.config.baseUrl}${path}`;

    if (!params || Object.keys(params).length === 0) {
      return base;
    }

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        query.set(key, String(value));
      }
    }

    const queryString = query.toString();
    if (queryString.length === 0) {
      return base;
    }

    return `${base}?${queryString}`;
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const base: Record<string, string> = {
      Authorization: `Bearer ${this.config.apiKey}`,
    };

    if (this.config.workspaceId !== undefined) {
      base['X-Workspace-Id'] = this.config.workspaceId;
    }

    return {
      ...base,
      ...extra,
    };
  }

  private async request<T>(
    url: string,
    init: RequestInit,
    path: string,
  ): Promise<T> {
    const { maxAttempts, backoffMs, retryOn } = this.config.retry;
    const method = (init.method ?? 'GET').toUpperCase();
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      try {
        const response = await fetch(url, {
          ...init,
          headers: this.buildHeaders(init.headers as Record<string, string> | undefined),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          if (response.status === 204 || response.headers.get('content-length') === '0') {
            return undefined as T;
          }
          return response.json() as Promise<T>;
        }

        const shouldRetry = retryOn.includes(response.status) && attempt < maxAttempts;

        if (shouldRetry) {
          lastError = await this.buildHttpError(response, method, path);
          await this.sleep(backoffMs);
          continue;
        }

        throw await this.buildHttpError(response, method, path);
      } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof MemsolusError) {
          throw error;
        }

        lastError = error;

        if (attempt < maxAttempts) {
          await this.sleep(backoffMs);
          continue;
        }

        if (this.isAbortError(error)) {
          throw new TimeoutError(
            `Request timed out after ${this.config.timeout}ms`,
            { requestMethod: method, requestPath: path },
          );
        }

        const networkMessage = error instanceof Error ? error.message : 'Network error';
        throw new NetworkError(networkMessage, {
          requestMethod: method,
          requestPath: path,
        });
      }
    }

    if (lastError instanceof MemsolusError) {
      throw lastError;
    }

    throw new MemsolusError('Request failed after all retry attempts', 0);
  }

  private isAbortError(error: unknown): boolean {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return true;
    }
    return false;
  }

  private async buildHttpError(
    response: Response,
    method: string,
    path: string,
  ): Promise<MemsolusError> {
    let message: string = response.statusText;
    let errorCode: string | undefined;
    let fieldErrors: readonly string[] = [];
    let body: Record<string, unknown> | undefined;

    try {
      const parsed = await response.json() as ApiErrorBody;
      body = parsed as Record<string, unknown>;

      if (typeof parsed.message === 'string') {
        message = parsed.message;
      } else if (Array.isArray(parsed.message)) {
        const stringFields = (parsed.message as unknown[]).filter(
          (item): item is string => typeof item === 'string',
        );
        fieldErrors = stringFields;
        if (stringFields.length > 0) {
          message = stringFields.join(', ');
        }
      }

      if (typeof parsed.error_code === 'string') {
        errorCode = parsed.error_code;
      }
    } catch {
      // Corpo não é JSON válido — manter statusText
    }

    const ctx: HttpErrorContext = {
      requestMethod: method,
      requestPath: path,
      responseBody: body,
    };

    if (response.status === HTTP_STATUS.BAD_REQUEST) {
      return new BadRequestError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.UNAUTHORIZED) {
      return new UnauthorizedError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.FORBIDDEN) {
      return new ForbiddenError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.NOT_FOUND) {
      return new NotFoundError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.CONFLICT) {
      return new ConflictError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.GONE) {
      return new GoneError(message, errorCode, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.UNPROCESSABLE) {
      return new ValidationError(message, errorCode, fieldErrors, toErrorOptions(ctx));
    }

    if (response.status === HTTP_STATUS.RATE_LIMITED) {
      return this.buildRateLimitError(response, message, errorCode, body, ctx);
    }

    if (response.status === HTTP_STATUS.SERVICE_UNAVAILABLE) {
      return new ServiceUnavailableError(message, errorCode, toErrorOptions(ctx));
    }

    return new MemsolusError(message, response.status, errorCode, toErrorOptions(ctx));
  }

  private buildRateLimitError(
    response: Response,
    message: string,
    errorCode: string | undefined,
    body: Record<string, unknown> | undefined,
    ctx: HttpErrorContext,
  ): MemsolusError {
    const retryAfterHeader = response.headers.get('Retry-After');
    const retryAfter = retryAfterHeader !== null ? parseInt(retryAfterHeader, 10) : 60;

    const rawLimit = body?.['limit'];
    const rawUsed = body?.['used'];
    const hasQuotaFields = typeof rawLimit === 'number' && typeof rawUsed === 'number';

    if (hasQuotaFields) {
      const rawResource = body?.['resource'];
      const resource = typeof rawResource === 'string' ? rawResource : undefined;
      return new QuotaExceededError(message, retryAfter, rawLimit, rawUsed, resource, errorCode, toErrorOptions(ctx));
    }

    return new RateLimitError(message, retryAfter, errorCode, toErrorOptions(ctx));
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
