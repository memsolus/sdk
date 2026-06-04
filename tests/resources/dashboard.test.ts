import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardResource } from '../../src/resources/dashboard/index.js';
import type { HttpClient } from '../../src/http.js';
import type { DashboardSummary } from '../../src/resources/dashboard/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeSummary = (overrides: Partial<DashboardSummary> = {}): DashboardSummary => ({
  totalMemories: 100,
  totalSearches: 50,
  totalTokens: 10000,
  comparisonPeriod: {
    memories: 80,
    searches: 40,
    tokens: 8000,
  },
  days: 30,
  ...overrides,
});

describe('DashboardResource', () => {
  let dashboard: DashboardResource;

  beforeEach(() => {
    vi.clearAllMocks();
    dashboard = new DashboardResource(mockHttp);
  });

  describe('summary', () => {
    it('faz GET em /v1/dashboard/summary', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeSummary());

      await dashboard.summary();

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/dashboard/summary',
        expect.anything(),
      );
    });

    it('usa days=30 como default quando não fornecido', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeSummary());

      await dashboard.summary();

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/dashboard/summary',
        expect.objectContaining({ days: 30 }),
      );
    });

    it('usa days customizado quando fornecido', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeSummary({ days: 7 }));

      await dashboard.summary({ days: 7 });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/dashboard/summary',
        expect.objectContaining({ days: 7 }),
      );
    });

    it('retorna DashboardSummary', async () => {
      const expected = makeSummary({ totalMemories: 250, days: 30 });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await dashboard.summary({ days: 30 });

      expect(result).toEqual(expected);
    });

    it('retorna comparisonPeriod com memories, searches e tokens', async () => {
      const expected = makeSummary({
        comparisonPeriod: { memories: 200, searches: 100, tokens: 20000 },
      });
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await dashboard.summary();

      expect(result.comparisonPeriod).toEqual({
        memories: 200,
        searches: 100,
        tokens: 20000,
      });
    });
  });
});
