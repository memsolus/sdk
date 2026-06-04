import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KnowledgeResource } from '../../src/resources/knowledge/index.js';
import type { HttpClient } from '../../src/http.js';
import type { Knowledge, MergedKnowledge } from '../../src/resources/knowledge/types.js';
import type { PaginatedResult } from '../../src/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeKnowledge = (overrides: Partial<Knowledge> = {}): Knowledge => ({
  id: 'know_123',
  content: 'test knowledge',
  category: 'general',
  sourceMemoryIds: ['mem_1'],
  createdAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

describe('KnowledgeResource', () => {
  let knowledge: KnowledgeResource;

  beforeEach(() => {
    vi.clearAllMocks();
    knowledge = new KnowledgeResource(mockHttp);
  });

  describe('list', () => {
    it('faz GET em /v1/knowledge', async () => {
      const mockResult: PaginatedResult<Knowledge> = {
        data: [makeKnowledge()],
        meta: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await knowledge.list();

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/knowledge',
        expect.anything(),
      );
    });

    it('retorna PaginatedResult<Knowledge> quando merged é false', async () => {
      const mockResult: PaginatedResult<Knowledge> = {
        data: [makeKnowledge()],
        meta: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      const result = await knowledge.list({ merged: false });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/knowledge',
        expect.objectContaining({ merged: false }),
      );
      expect(result).toEqual(mockResult);
    });

    it('retorna MergedKnowledge quando merged é true', async () => {
      const mockMerged: MergedKnowledge = {
        entries: [makeKnowledge()],
        mergedAt: '2024-01-01T00:00:00Z',
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockMerged);

      const result = await knowledge.list({ merged: true });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/knowledge',
        expect.objectContaining({ merged: true }),
      );
      expect(result).toEqual(mockMerged);
    });

    it('passa userId quando fornecido', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce({
        data: [],
        meta: { total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });

      await knowledge.list({ userId: 'user-1' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/knowledge',
        expect.objectContaining({ userId: 'user-1' }),
      );
    });

    it('passa category quando fornecida', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce({
        data: [],
        meta: { total: 0, page: 1, pageSize: 20, totalPages: 0 },
      });

      await knowledge.list({ category: 'tech' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/knowledge',
        expect.objectContaining({ category: 'tech' }),
      );
    });
  });

  describe('get', () => {
    it('faz GET em /v1/knowledge/:id', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeKnowledge({ id: 'know_abc' }));

      await knowledge.get({ id: 'know_abc' });

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/knowledge/know_abc');
    });

    it('retorna a Knowledge entry', async () => {
      const expected = makeKnowledge({ id: 'know_abc', content: 'specific knowledge' });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await knowledge.get({ id: 'know_abc' });

      expect(result).toEqual(expected);
    });
  });
});
