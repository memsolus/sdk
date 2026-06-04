import { describe, expect, it } from 'vitest';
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
} from '../src/errors.js';

describe('MemsolusError', () => {
  it('herda de Error', () => {
    const error = new MemsolusError('test', 500);
    expect(error).toBeInstanceOf(Error);
  });

  it('expõe statusCode correto', () => {
    const error = new MemsolusError('test', 500);
    expect(error.statusCode).toBe(500);
  });

  it('expõe message acessível', () => {
    const error = new MemsolusError('algo deu errado', 500);
    expect(error.message).toBe('algo deu errado');
  });

  it('expõe code quando fornecido', () => {
    const error = new MemsolusError('test', 500, 'INTERNAL_ERROR');
    expect(error.code).toBe('INTERNAL_ERROR');
  });

  it('code é undefined quando não fornecido', () => {
    const error = new MemsolusError('test', 500);
    expect(error.code).toBeUndefined();
  });

  it('name é MemsolusError', () => {
    const error = new MemsolusError('test', 500);
    expect(error.name).toBe('MemsolusError');
  });

  it('requestMethod acessível quando fornecido via options', () => {
    const error = new MemsolusError('test', 404, undefined, {
      requestMethod: 'GET',
    });
    expect(error.requestMethod).toBe('GET');
  });

  it('requestPath acessível quando fornecido via options', () => {
    const error = new MemsolusError('test', 404, undefined, {
      requestPath: '/v1/memories/abc',
    });
    expect(error.requestPath).toBe('/v1/memories/abc');
  });

  it('responseBody acessível quando fornecido via options', () => {
    const body = { status_code: 404, error: 'Not Found', message: 'gone' };
    const error = new MemsolusError('test', 404, undefined, {
      responseBody: body,
    });
    expect(error.responseBody).toEqual(body);
  });

  it('campos opcionais são undefined quando não fornecidos', () => {
    const error = new MemsolusError('test', 500);
    expect(error.requestMethod).toBeUndefined();
    expect(error.requestPath).toBeUndefined();
    expect(error.responseBody).toBeUndefined();
  });

  it('code e options podem coexistir', () => {
    const error = new MemsolusError('test', 404, 'MEMORY_NOT_FOUND', {
      requestMethod: 'DELETE',
      requestPath: '/v1/memories/abc',
    });
    expect(error.code).toBe('MEMORY_NOT_FOUND');
    expect(error.requestMethod).toBe('DELETE');
    expect(error.requestPath).toBe('/v1/memories/abc');
  });
});

describe('NotFoundError', () => {
  it('tem statusCode 404', () => {
    const error = new NotFoundError();
    expect(error.statusCode).toBe(404);
  });

  it('é instanceof MemsolusError', () => {
    const error = new NotFoundError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new NotFoundError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem mensagem default', () => {
    const error = new NotFoundError();
    expect(error.message).toBe('Resource not found');
  });

  it('aceita mensagem customizada', () => {
    const error = new NotFoundError('Memory not found');
    expect(error.message).toBe('Memory not found');
  });

  it('aceita code customizado', () => {
    const error = new NotFoundError('not found', 'MEMORY_NOT_FOUND');
    expect(error.code).toBe('MEMORY_NOT_FOUND');
  });

  it('name é NotFoundError', () => {
    const error = new NotFoundError();
    expect(error.name).toBe('NotFoundError');
  });
});

describe('ValidationError', () => {
  it('tem statusCode 422', () => {
    const error = new ValidationError();
    expect(error.statusCode).toBe(422);
  });

  it('é instanceof MemsolusError', () => {
    const error = new ValidationError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new ValidationError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem mensagem default', () => {
    const error = new ValidationError();
    expect(error.message).toBe('Validation failed');
  });

  it('code contém informação do campo quando fornecido', () => {
    const error = new ValidationError('Invalid content', 'content.required');
    expect(error.code).toBe('content.required');
  });

  it('name é ValidationError', () => {
    const error = new ValidationError();
    expect(error.name).toBe('ValidationError');
  });

  it('fieldErrors é array vazio quando não fornecido', () => {
    const error = new ValidationError();
    expect(error.fieldErrors).toEqual([]);
  });

  it('fieldErrors é readonly array', () => {
    const error = new ValidationError('Validation failed', undefined, [
      'content must be a string',
    ]);
    expect(Array.isArray(error.fieldErrors)).toBe(true);
  });

  it('fieldErrors populado quando array fornecido', () => {
    const fields = ['content must be a string', 'priority must be LOW, MEDIUM or HIGH'];
    const error = new ValidationError('Validation failed', undefined, fields);
    expect(error.fieldErrors).toEqual(fields);
  });

  it('fieldErrors vazio quando message é string simples', () => {
    const error = new ValidationError('Validation failed');
    expect(error.fieldErrors).toHaveLength(0);
  });
});

describe('RateLimitError', () => {
  it('tem statusCode 429', () => {
    const error = new RateLimitError();
    expect(error.statusCode).toBe(429);
  });

  it('é instanceof MemsolusError', () => {
    const error = new RateLimitError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new RateLimitError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem retryAfter com default 60', () => {
    const error = new RateLimitError();
    expect(error.retryAfter).toBe(60);
  });

  it('retryAfter reflete o valor passado no construtor', () => {
    const error = new RateLimitError('Rate limit exceeded', 120);
    expect(error.retryAfter).toBe(120);
  });

  it('tem mensagem default', () => {
    const error = new RateLimitError();
    expect(error.message).toBe('Rate limit exceeded');
  });

  it('name é RateLimitError', () => {
    const error = new RateLimitError();
    expect(error.name).toBe('RateLimitError');
  });
});

describe('UnauthorizedError', () => {
  it('tem statusCode 401', () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
  });

  it('é instanceof MemsolusError', () => {
    const error = new UnauthorizedError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new UnauthorizedError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem mensagem default', () => {
    const error = new UnauthorizedError();
    expect(error.message).toBe('Unauthorized');
  });

  it('name é UnauthorizedError', () => {
    const error = new UnauthorizedError();
    expect(error.name).toBe('UnauthorizedError');
  });
});

describe('ForbiddenError', () => {
  it('tem statusCode 403', () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(403);
  });

  it('é instanceof MemsolusError', () => {
    const error = new ForbiddenError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new ForbiddenError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem mensagem default', () => {
    const error = new ForbiddenError();
    expect(error.message).toBe('Forbidden');
  });

  it('name é ForbiddenError', () => {
    const error = new ForbiddenError();
    expect(error.name).toBe('ForbiddenError');
  });
});

describe('BadRequestError', () => {
  it('tem statusCode 400', () => {
    const error = new BadRequestError();
    expect(error.statusCode).toBe(400);
  });

  it('name é BadRequestError', () => {
    const error = new BadRequestError();
    expect(error.name).toBe('BadRequestError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new BadRequestError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new BadRequestError();
    expect(error).toBeInstanceOf(Error);
  });

  it('tem mensagem default', () => {
    const error = new BadRequestError();
    expect(error.message).toBe('Bad request');
  });

  it('aceita mensagem customizada', () => {
    const error = new BadRequestError('Invalid parameter');
    expect(error.message).toBe('Invalid parameter');
  });
});

describe('ConflictError', () => {
  it('tem statusCode 409', () => {
    const error = new ConflictError();
    expect(error.statusCode).toBe(409);
  });

  it('name é ConflictError', () => {
    const error = new ConflictError();
    expect(error.name).toBe('ConflictError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new ConflictError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new ConflictError();
    expect(error).toBeInstanceOf(Error);
  });
});

describe('GoneError', () => {
  it('tem statusCode 410', () => {
    const error = new GoneError();
    expect(error.statusCode).toBe(410);
  });

  it('name é GoneError', () => {
    const error = new GoneError();
    expect(error.name).toBe('GoneError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new GoneError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new GoneError();
    expect(error).toBeInstanceOf(Error);
  });
});

describe('QuotaExceededError', () => {
  it('tem statusCode 429', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000);
    expect(error.statusCode).toBe(429);
  });

  it('name é QuotaExceededError', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000);
    expect(error.name).toBe('QuotaExceededError');
  });

  it('é instanceof RateLimitError', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000);
    expect(error).toBeInstanceOf(RateLimitError);
  });

  it('é instanceof MemsolusError', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000);
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('carrega limit e used', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 9999);
    expect(error.limit).toBe(10000);
    expect(error.used).toBe(9999);
  });

  it('carrega resource quando fornecido', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000, 'memories');
    expect(error.resource).toBe('memories');
  });

  it('resource é undefined quando não fornecido', () => {
    const error = new QuotaExceededError('Quota exceeded', 60, 10000, 10000);
    expect(error.resource).toBeUndefined();
  });

  it('retryAfter acessível (herdado de RateLimitError)', () => {
    const error = new QuotaExceededError('Quota exceeded', 120, 10000, 10000);
    expect(error.retryAfter).toBe(120);
  });
});

describe('ServiceUnavailableError', () => {
  it('tem statusCode 503', () => {
    const error = new ServiceUnavailableError();
    expect(error.statusCode).toBe(503);
  });

  it('name é ServiceUnavailableError', () => {
    const error = new ServiceUnavailableError();
    expect(error.name).toBe('ServiceUnavailableError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new ServiceUnavailableError();
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new ServiceUnavailableError();
    expect(error).toBeInstanceOf(Error);
  });
});

describe('TimeoutError', () => {
  it('tem statusCode 0', () => {
    const error = new TimeoutError('Request timed out after 5000ms');
    expect(error.statusCode).toBe(0);
  });

  it('name é TimeoutError', () => {
    const error = new TimeoutError('Request timed out after 5000ms');
    expect(error.name).toBe('TimeoutError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new TimeoutError('Request timed out after 5000ms');
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new TimeoutError('Request timed out after 5000ms');
    expect(error).toBeInstanceOf(Error);
  });

  it('message contém informação de timeout', () => {
    const error = new TimeoutError('Request timed out after 5000ms');
    expect(error.message).toContain('5000ms');
  });
});

describe('NetworkError', () => {
  it('tem statusCode 0', () => {
    const error = new NetworkError('fetch failed');
    expect(error.statusCode).toBe(0);
  });

  it('name é NetworkError', () => {
    const error = new NetworkError('fetch failed');
    expect(error.name).toBe('NetworkError');
  });

  it('é instanceof MemsolusError', () => {
    const error = new NetworkError('fetch failed');
    expect(error).toBeInstanceOf(MemsolusError);
  });

  it('é instanceof Error', () => {
    const error = new NetworkError('fetch failed');
    expect(error).toBeInstanceOf(Error);
  });
});

describe('instanceof checks cruzados', () => {
  it('NotFoundError não é instanceof ValidationError', () => {
    const error = new NotFoundError();
    expect(error).not.toBeInstanceOf(ValidationError);
  });

  it('todas as subclasses são instanceof MemsolusError', () => {
    const errors: MemsolusError[] = [
      new NotFoundError(),
      new ValidationError(),
      new RateLimitError(),
      new UnauthorizedError(),
      new ForbiddenError(),
      new BadRequestError(),
      new ConflictError(),
      new GoneError(),
      new QuotaExceededError('Quota exceeded', 60, 1000, 1000),
      new ServiceUnavailableError(),
      new TimeoutError('timed out'),
      new NetworkError('failed'),
    ];

    for (const error of errors) {
      expect(error).toBeInstanceOf(MemsolusError);
    }
  });

  it('QuotaExceededError é instanceof RateLimitError mas TimeoutError não é', () => {
    expect(new QuotaExceededError('q', 60, 1, 1)).toBeInstanceOf(RateLimitError);
    expect(new TimeoutError('t')).not.toBeInstanceOf(RateLimitError);
  });
});
