import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoriesResource } from '../../src/resources/categories/index.js';
import type { HttpClient } from '../../src/http.js';
import type { CategoriesListResult } from '../../src/resources/categories/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

describe('CategoriesResource', () => {
  let categories: CategoriesResource;

  beforeEach(() => {
    vi.clearAllMocks();
    categories = new CategoriesResource(mockHttp);
  });

  describe('list', () => {
    it('faz GET em /v1/memories/categories', async () => {
      const mockResult: CategoriesListResult = { categories: ['tech', 'science'] };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await categories.list();

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/memories/categories');
    });

    it('retorna objeto com propriedade categories como array', async () => {
      const expected: CategoriesListResult = {
        categories: ['technology', 'science', 'history', 'philosophy'],
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await categories.list();

      expect(result).toEqual(expected);
      expect(Array.isArray(result.categories)).toBe(true);
    });

    it('retorna array vazio quando não há categorias', async () => {
      const mockResult: CategoriesListResult = { categories: [] };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      const result = await categories.list();

      expect(result.categories).toHaveLength(0);
    });

    it('categories contém strings', async () => {
      const mockResult: CategoriesListResult = { categories: ['ai', 'ml', 'nlp'] };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      const result = await categories.list();

      for (const category of result.categories) {
        expect(typeof category).toBe('string');
      }
    });
  });
});
