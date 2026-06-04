import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
import { HttpClient } from '../src/http.js';

const BASE_CONFIG = {
  baseUrl: 'https://api.memsolus.com',
  apiKey: 'msk_test_key',
  workspaceId: 'ws-test-123',
  timeout: 5000,
  retry: { maxAttempts: 3, backoffMs: 100, retryOn: [429, 503] },
} as const;

describe('HttpClient', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const makeClient = (): HttpClient => new HttpClient(BASE_CONFIG);

  const makeJsonResponse = (body: unknown, status = 200): Response => {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  describe('construtor', () => {
    it('constrói sem lançar quando config é válida', () => {
      expect(() => makeClient()).not.toThrow();
    });
  });

  describe('headers de autenticação', () => {
    it('adiciona Authorization: Bearer {apiKey} em todas as requests', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ data: [] }));
      const client = makeClient();

      await client.get('/v1/memories');

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer msk_test_key',
          }),
        }),
      );
    });

    it('adiciona X-Workspace-Id quando workspaceId está definido', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ data: [] }));
      const client = makeClient();

      await client.get('/v1/memories');

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Workspace-Id': 'ws-test-123',
          }),
        }),
      );
    });

    it('omite X-Workspace-Id quando workspaceId não está definido', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ data: [] }));
      const client = new HttpClient({
        ...BASE_CONFIG,
        workspaceId: undefined,
      });

      await client.get('/v1/memories');

      const calledHeaders = (fetchMock.mock.calls[0]?.[1] as RequestInit | undefined)?.headers as
        | Record<string, string>
        | undefined;

      expect(calledHeaders).not.toHaveProperty('X-Workspace-Id');
    });
  });

  describe('GET', () => {
    it('faz GET request no path correto', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.get('/v1/memories/mem_1');

      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.memsolus.com/v1/memories/mem_1',
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('serializa query params na URL', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ data: [] }));
      const client = makeClient();

      await client.get('/v1/memories', { page: 1, limit: 20 });

      const calledUrl = fetchMock.mock.calls[0]?.[0] as string;
      expect(calledUrl).toContain('page=1');
      expect(calledUrl).toContain('limit=20');
    });

    it('retorna JSON parseado da resposta', async () => {
      const payload = { id: 'mem_1', content: 'test content' };
      fetchMock.mockResolvedValueOnce(makeJsonResponse(payload));
      const client = makeClient();

      const result = await client.get<typeof payload>('/v1/memories/mem_1');

      expect(result).toEqual(payload);
    });
  });

  describe('POST', () => {
    it('faz POST request no path correto', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.post('/v1/memories', { content: 'hello' });

      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.memsolus.com/v1/memories',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    it('envia body como JSON', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.post('/v1/memories', { content: 'hello world' });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({ content: 'hello world' }),
        }),
      );
    });

    it('inclui Content-Type application/json', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.post('/v1/memories', { content: 'test' });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        }),
      );
    });
  });

  describe('PATCH', () => {
    it('faz PATCH request no path correto', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.patch('/v1/memories/mem_1', { content: 'updated' });

      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.memsolus.com/v1/memories/mem_1',
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    it('envia body como JSON', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ id: 'mem_1' }));
      const client = makeClient();

      await client.patch('/v1/memories/mem_1', { content: 'updated content' });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({ content: 'updated content' }),
        }),
      );
    });
  });

  describe('DELETE', () => {
    it('faz DELETE request no path correto', async () => {
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
      const client = makeClient();

      await client.delete('/v1/memories/mem_1');

      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.memsolus.com/v1/memories/mem_1',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });

    it('retorna void em sucesso', async () => {
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
      const client = makeClient();

      const result = await client.delete('/v1/memories/mem_1');

      expect(result).toBeUndefined();
    });
  });

  describe('timeout', () => {
    it('aborta a request após o timeout configurado', async () => {
      fetchMock.mockImplementationOnce(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            const signal = options.signal as AbortSignal | undefined;
            if (signal) {
              signal.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              });
            }
          }),
      );

      const client = new HttpClient({ ...BASE_CONFIG, timeout: 1 });

      await expect(client.get('/v1/memories')).rejects.toThrow();
    });

    it('timeout lança TimeoutError (não MemsolusError genérico)', async () => {
      fetchMock.mockImplementationOnce(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            const signal = options.signal as AbortSignal | undefined;
            if (signal) {
              signal.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              });
            }
          }),
      );

      const client = new HttpClient({
        ...BASE_CONFIG,
        timeout: 1,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect(error).toBeInstanceOf(TimeoutError);
    });

    it('mensagem do TimeoutError inclui timeout em ms', async () => {
      fetchMock.mockImplementationOnce(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            const signal = options.signal as AbortSignal | undefined;
            if (signal) {
              signal.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              });
            }
          }),
      );

      const client = new HttpClient({
        ...BASE_CONFIG,
        timeout: 3000,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect((error as TimeoutError).message).toContain('3000ms');
    });

    it('TimeoutError carrega requestMethod e requestPath', async () => {
      fetchMock.mockImplementationOnce(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            const signal = options.signal as AbortSignal | undefined;
            if (signal) {
              signal.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              });
            }
          }),
      );

      const client = new HttpClient({
        ...BASE_CONFIG,
        timeout: 1,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories/abc').catch((e: unknown) => e);

      expect((error as TimeoutError).requestMethod).toBe('GET');
      expect((error as TimeoutError).requestPath).toBe('/v1/memories/abc');
    });
  });

  describe('tratamento de erros HTTP', () => {
    it('erro 404 lança NotFoundError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'not found' }, 404),
      );
      const client = makeClient();

      await expect(client.get('/v1/memories/unknown')).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it('erro 401 lança UnauthorizedError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'unauthorized' }, 401),
      );
      const client = makeClient();

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        UnauthorizedError,
      );
    });

    it('erro 403 lança ForbiddenError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'forbidden' }, 403),
      );
      const client = makeClient();

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it('erro 422 lança ValidationError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'validation failed' }, 422),
      );
      const client = makeClient();

      await expect(
        client.post('/v1/memories', { content: '' }),
      ).rejects.toBeInstanceOf(ValidationError);
    });

    it('erro 429 lança RateLimitError com retryAfter', async () => {
      fetchMock.mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'rate limited' }), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '30',
          },
        }),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect(error).toBeInstanceOf(RateLimitError);
      expect((error as RateLimitError).retryAfter).toBe(30);
    });

    it('erro 500 lança MemsolusError genérico', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'internal server error' }, 500),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        MemsolusError,
      );
    });

    it('erro de rede lança MemsolusError', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        MemsolusError,
      );
    });

    it('erro 400 lança BadRequestError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'bad request' }, 400),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        BadRequestError,
      );
    });

    it('erro 409 lança ConflictError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(
          { message: 'conflict', error_code: 'DUPLICATE_MEMORY' },
          409,
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.post('/v1/memories', {})).rejects.toBeInstanceOf(
        ConflictError,
      );
    });

    it('erro 410 lança GoneError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(
          { message: 'export expired', error_code: 'EXPORT_EXPIRED' },
          410,
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.get('/v1/exports/abc')).rejects.toBeInstanceOf(
        GoneError,
      );
    });

    it('erro 503 lança ServiceUnavailableError', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'service unavailable' }, 503),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(
        ServiceUnavailableError,
      );
    });
  });

  describe('parsing de error_code da API', () => {
    it('resposta com error_code popula campo code do erro', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(
          {
            status_code: 404,
            error: 'Not Found',
            message: 'Memory abc123 not found',
            error_code: 'MEMORY_NOT_FOUND',
          },
          404,
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories/abc123').catch((e: unknown) => e);

      expect((error as MemsolusError).code).toBe('MEMORY_NOT_FOUND');
    });

    it('resposta sem error_code → erro.code é undefined', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'not found' }, 404),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories/x').catch((e: unknown) => e);

      expect((error as MemsolusError).code).toBeUndefined();
    });

    it('error_code null na resposta → erro.code é undefined', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(
          { message: ['content must be a string'], error_code: null },
          422,
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.post('/v1/memories', {}).catch((e: unknown) => e);

      expect((error as MemsolusError).code).toBeUndefined();
    });
  });

  describe('contexto de request no erro', () => {
    it('erro 404 carrega requestMethod e requestPath', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'not found', error_code: 'MEMORY_NOT_FOUND' }, 404),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories/abc').catch((e: unknown) => e);

      expect((error as MemsolusError).requestMethod).toBe('GET');
      expect((error as MemsolusError).requestPath).toBe('/v1/memories/abc');
    });

    it('erro de network carrega requestMethod e requestPath', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.delete('/v1/memories/abc').catch((e: unknown) => e);

      expect((error as MemsolusError).requestMethod).toBe('DELETE');
      expect((error as MemsolusError).requestPath).toBe('/v1/memories/abc');
    });
  });

  describe('responseBody no erro', () => {
    it('erro 404 carrega body completo da resposta', async () => {
      const body = {
        status_code: 404,
        error: 'Not Found',
        message: 'Memory abc123 not found',
        error_code: 'MEMORY_NOT_FOUND',
      };
      fetchMock.mockResolvedValueOnce(makeJsonResponse(body, 404));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories/abc123').catch((e: unknown) => e);

      expect((error as MemsolusError).responseBody).toEqual(body);
    });
  });

  describe('quota errors', () => {
    it('429 com error_code contendo QUOTA e limit/used → QuotaExceededError', async () => {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status_code: 429,
            error: 'Too Many Requests',
            message: 'Memory quota exceeded',
            error_code: 'MEMORY_QUOTA_EXCEEDED',
            limit: 10000,
            used: 10000,
          }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json', 'Retry-After': '0' },
          },
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.post('/v1/memories', {}).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(QuotaExceededError);
      expect((error as QuotaExceededError).limit).toBe(10000);
      expect((error as QuotaExceededError).used).toBe(10000);
    });

    it('429 com limit/used mas sem QUOTA no error_code → QuotaExceededError', async () => {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            message: 'Quota exceeded',
            error_code: 'WORKSPACE_QUOTA_EXCEEDED',
            limit: 5000,
            used: 5000,
          }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json', 'Retry-After': '0' },
          },
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.post('/v1/memories', {}).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(QuotaExceededError);
    });

    it('429 sem error_code e sem limit/used → RateLimitError normal', async () => {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ message: 'rate limited' }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json', 'Retry-After': '30' },
          },
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect(error).toBeInstanceOf(RateLimitError);
      expect(error).not.toBeInstanceOf(QuotaExceededError);
    });
  });

  describe('network errors', () => {
    it('fetch falha com TypeError → NetworkError', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect(error).toBeInstanceOf(NetworkError);
    });

    it('NetworkError preserva a mensagem original do erro', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.get('/v1/memories').catch((e: unknown) => e);

      expect((error as NetworkError).message).toBe('Failed to fetch');
    });
  });

  describe('ValidationError com field errors', () => {
    it('422 com message array → ValidationError com fieldErrors populado', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse(
          {
            status_code: 422,
            error: 'Unprocessable Entity',
            message: ['content must be a string', 'priority must be LOW, MEDIUM or HIGH'],
            error_code: null,
          },
          422,
        ),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.post('/v1/memories', {}).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fieldErrors).toEqual([
        'content must be a string',
        'priority must be LOW, MEDIUM or HIGH',
      ]);
    });

    it('422 com message string → ValidationError com fieldErrors vazio', async () => {
      fetchMock.mockResolvedValueOnce(
        makeJsonResponse({ message: 'validation failed' }, 422),
      );
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 1, backoffMs: 0, retryOn: [] },
      });

      const error = await client.post('/v1/memories', {}).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fieldErrors).toEqual([]);
    });
  });

  describe('retry', () => {
    it('retenta em 429 com backoff', async () => {
      fetchMock
        .mockResolvedValueOnce(makeJsonResponse({ message: 'rate limited' }, 429))
        .mockResolvedValueOnce(makeJsonResponse({ data: [] }, 200));

      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 2, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.get('/v1/memories');

      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('retenta em 503 com backoff', async () => {
      fetchMock
        .mockResolvedValueOnce(makeJsonResponse({ message: 'unavailable' }, 503))
        .mockResolvedValueOnce(makeJsonResponse({ data: [] }, 200));

      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 2, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.get('/v1/memories');

      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('não retenta em 400', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ message: 'bad request' }, 400));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 3, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.get('/v1/memories').catch(() => undefined);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('não retenta em 401', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ message: 'unauthorized' }, 401));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 3, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.get('/v1/memories').catch(() => undefined);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('não retenta em 404', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ message: 'not found' }, 404));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 3, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.get('/v1/memories/x').catch(() => undefined);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('não retenta em 422', async () => {
      fetchMock.mockResolvedValueOnce(makeJsonResponse({ message: 'validation failed' }, 422));
      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 3, backoffMs: 0, retryOn: [429, 503] },
      });

      await client.post('/v1/memories', {}).catch(() => undefined);

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('respeita maxAttempts e falha após esgotar tentativas', async () => {
      fetchMock.mockResolvedValue(makeJsonResponse({ message: 'unavailable' }, 503));

      const client = new HttpClient({
        ...BASE_CONFIG,
        retry: { maxAttempts: 3, backoffMs: 0, retryOn: [503] },
      });

      await expect(client.get('/v1/memories')).rejects.toBeInstanceOf(MemsolusError);
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });
});
