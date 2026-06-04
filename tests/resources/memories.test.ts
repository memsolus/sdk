import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoriesResource } from '../../src/resources/memories/index.js';
import {
  FeedbackSignal,
  MemoryLayer,
  MemoryPriority,
  MemoryStatus,
  SearchMode,
} from '../../src/types.js';
import type { HttpClient } from '../../src/http.js';
import type { Memory, MemoryEvent, SearchResult } from '../../src/resources/memories/types.js';
import type { PaginatedResult } from '../../src/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeMemory = (overrides: Partial<Memory> = {}): Memory => ({
  id: 'mem_123',
  content: 'test memory content',
  layer: MemoryLayer.RAW,
  priority: MemoryPriority.MEDIUM,
  status: MemoryStatus.READY,
  categories: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

describe('MemoriesResource', () => {
  let memories: MemoriesResource;

  beforeEach(() => {
    vi.clearAllMocks();
    memories = new MemoriesResource(mockHttp);
  });

  describe('create', () => {
    it('faz POST em /v1/memories com content', async () => {
      const mockMemory = makeMemory({ content: 'hello world' });
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockMemory);

      const result = await memories.create({ content: 'hello world' });

      expect(mockHttp.post).toHaveBeenCalledWith('/v1/memories', {
        content: 'hello world',
      });
      expect(result).toEqual(mockMemory);
    });

    it('passa userId quando fornecido', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(makeMemory());

      await memories.create({ content: 'test', userId: 'user-abc' });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories',
        expect.objectContaining({ userId: 'user-abc' }),
      );
    });

    it('passa agentId quando fornecido', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(makeMemory());

      await memories.create({ content: 'test', agentId: 'agent-xyz' });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories',
        expect.objectContaining({ agentId: 'agent-xyz' }),
      );
    });

    it('passa priority quando fornecida', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(makeMemory({ priority: MemoryPriority.HIGH }));

      await memories.create({ content: 'test', priority: MemoryPriority.HIGH });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories',
        expect.objectContaining({ priority: MemoryPriority.HIGH }),
      );
    });

    it('retorna a Memory criada', async () => {
      const expected = makeMemory({ id: 'mem_new', content: 'new memory' });
      vi.mocked(mockHttp.post).mockResolvedValueOnce(expected);

      const result = await memories.create({ content: 'new memory' });

      expect(result).toEqual(expected);
    });
  });

  describe('search', () => {
    it('faz POST em /v1/memories/search com query', async () => {
      const mockResult: SearchResult = {
        data: [makeMemory()],
        meta: { total: 1, mode: 'hybrid' },
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockResult);

      await memories.search({ query: 'test query' });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories/search',
        expect.objectContaining({ query: 'test query' }),
      );
    });

    it('usa mode hybrid como default', async () => {
      const mockResult: SearchResult = {
        data: [],
        meta: { total: 0, mode: 'hybrid' },
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockResult);

      await memories.search({ query: 'test' });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories/search',
        expect.objectContaining({ mode: SearchMode.HYBRID }),
      );
    });

    it('passa mode customizado quando fornecido', async () => {
      const mockResult: SearchResult = {
        data: [],
        meta: { total: 0, mode: 'semantic' },
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockResult);

      await memories.search({ query: 'test', mode: SearchMode.SEMANTIC });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories/search',
        expect.objectContaining({ mode: SearchMode.SEMANTIC }),
      );
    });

    it('retorna SearchResult', async () => {
      const expected: SearchResult = {
        data: [makeMemory({ score: 0.95 })],
        meta: { total: 1, mode: 'hybrid' },
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(expected);

      const result = await memories.search({ query: 'test' });

      expect(result).toEqual(expected);
    });
  });

  describe('list', () => {
    it('faz GET em /v1/memories', async () => {
      const mockResult: PaginatedResult<Memory> = {
        data: [],
        meta: { total: 0, page: 1, pageSize: 20, totalPages: 0 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await memories.list({ page: 1, limit: 20 });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/memories',
        expect.objectContaining({ page: 1, limit: 20 }),
      );
    });

    it('passa filtros opcionais corretamente', async () => {
      const mockResult: PaginatedResult<Memory> = {
        data: [],
        meta: { total: 0, page: 1, pageSize: 10, totalPages: 0 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await memories.list({ userId: 'user-1', layer: MemoryLayer.RAW });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/memories',
        expect.objectContaining({ userId: 'user-1', layer: MemoryLayer.RAW }),
      );
    });

    it('retorna PaginatedResult<Memory>', async () => {
      const expected: PaginatedResult<Memory> = {
        data: [makeMemory()],
        meta: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await memories.list();

      expect(result).toEqual(expected);
    });
  });

  describe('get', () => {
    it('faz GET em /v1/memories/:id', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeMemory({ id: 'mem_abc' }));

      await memories.get({ id: 'mem_abc' });

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/memories/mem_abc');
    });

    it('retorna a Memory', async () => {
      const expected = makeMemory({ id: 'mem_abc', content: 'specific content' });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await memories.get({ id: 'mem_abc' });

      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('faz PATCH em /v1/memories/:id', async () => {
      vi.mocked(mockHttp.patch).mockResolvedValueOnce(makeMemory({ content: 'updated' }));

      await memories.update({ id: 'mem_abc', content: 'updated' });

      expect(mockHttp.patch).toHaveBeenCalledWith(
        '/v1/memories/mem_abc',
        expect.objectContaining({ content: 'updated' }),
      );
    });

    it('passa priority quando fornecida', async () => {
      vi.mocked(mockHttp.patch).mockResolvedValueOnce(makeMemory());

      await memories.update({ id: 'mem_abc', priority: MemoryPriority.LOW });

      expect(mockHttp.patch).toHaveBeenCalledWith(
        '/v1/memories/mem_abc',
        expect.objectContaining({ priority: MemoryPriority.LOW }),
      );
    });

    it('retorna a Memory atualizada', async () => {
      const expected = makeMemory({ content: 'updated content' });
      vi.mocked(mockHttp.patch).mockResolvedValueOnce(expected);

      const result = await memories.update({ id: 'mem_abc', content: 'updated content' });

      expect(result).toEqual(expected);
    });
  });

  describe('delete', () => {
    it('faz DELETE em /v1/memories/:id', async () => {
      vi.mocked(mockHttp.delete).mockResolvedValueOnce(undefined);

      await memories.delete({ id: 'mem_abc' });

      expect(mockHttp.delete).toHaveBeenCalledWith('/v1/memories/mem_abc');
    });

    it('retorna void', async () => {
      vi.mocked(mockHttp.delete).mockResolvedValueOnce(undefined);

      const result = await memories.delete({ id: 'mem_abc' });

      expect(result).toBeUndefined();
    });
  });

  describe('promote', () => {
    it('faz POST em /v1/memories/:id/promote', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(undefined);

      await memories.promote({ id: 'mem_abc' });

      expect(mockHttp.post).toHaveBeenCalledWith('/v1/memories/mem_abc/promote');
    });

    it('retorna void', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(undefined);

      const result = await memories.promote({ id: 'mem_abc' });

      expect(result).toBeUndefined();
    });
  });

  describe('feedback', () => {
    it('faz POST em /v1/memories/:id/feedback com signal', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(undefined);

      await memories.feedback({ id: 'mem_abc', signal: FeedbackSignal.POSITIVE });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories/mem_abc/feedback',
        expect.objectContaining({ signal: FeedbackSignal.POSITIVE }),
      );
    });

    it('passa comment quando fornecido', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(undefined);

      await memories.feedback({
        id: 'mem_abc',
        signal: FeedbackSignal.NEGATIVE,
        comment: 'irrelevant',
      });

      expect(mockHttp.post).toHaveBeenCalledWith(
        '/v1/memories/mem_abc/feedback',
        expect.objectContaining({ comment: 'irrelevant' }),
      );
    });

    it('retorna void', async () => {
      vi.mocked(mockHttp.post).mockResolvedValueOnce(undefined);

      const result = await memories.feedback({ id: 'mem_abc', signal: FeedbackSignal.NEUTRAL });

      expect(result).toBeUndefined();
    });
  });

  describe('history', () => {
    it('faz GET em /v1/memories/:id/history', async () => {
      const mockResult: PaginatedResult<MemoryEvent> = {
        data: [],
        meta: { total: 0, page: 1, pageSize: 20, totalPages: 0 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await memories.history({ id: 'mem_abc' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/memories/mem_abc/history',
        expect.anything(),
      );
    });

    it('passa page e limit quando fornecidos', async () => {
      const mockResult: PaginatedResult<MemoryEvent> = {
        data: [],
        meta: { total: 0, page: 2, pageSize: 10, totalPages: 0 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await memories.history({ id: 'mem_abc', page: 2, limit: 10 });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/memories/mem_abc/history',
        expect.objectContaining({ page: 2, limit: 10 }),
      );
    });

    it('retorna PaginatedResult<MemoryEvent>', async () => {
      const mockEvent: MemoryEvent = {
        id: 'evt_1',
        memoryId: 'mem_abc',
        type: 'created',
        createdAt: '2024-01-01T00:00:00Z',
      };
      const expected: PaginatedResult<MemoryEvent> = {
        data: [mockEvent],
        meta: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await memories.history({ id: 'mem_abc' });

      expect(result).toEqual(expected);
    });
  });
});
