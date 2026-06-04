import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsageResource } from '../../src/resources/usage/index.js';
import type { HttpClient } from '../../src/http.js';
import type { Usage } from '../../src/resources/usage/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeRawSubscriptionResponse = (overrides: { withTokens?: boolean } = {}) => ({
  id: 'sub_abc123',
  status: 'active',
  plan: { name: 'Pro', tier: 'PRO' },
  usage: {
    memories: {
      used: 150,
      limit: 10000,
      projected_end_of_cycle: 450,
      risk: 'LOW' as const,
    },
    requests: {
      used: 1200,
      limit: 36000,
      projected_end_of_cycle: 3600,
      risk: 'LOW' as const,
    },
    ...(overrides.withTokens
      ? {
          tokens: {
            inputTokens: 50000,
            outputTokens: 30000,
            processingInputTokens: 10000,
            processingOutputTokens: 5000,
            total: 95000,
            limit: 500000,
            projected_end_of_cycle: 285000,
            risk: 'LOW' as const,
          },
        }
      : {}),
    cycle: {
      start: '2026-06-01T00:00:00Z',
      end: '2026-07-01T00:00:00Z',
      days_elapsed: 3,
      days_total: 30,
    },
  },
  paymentMethod: { last4: '4242', brand: 'visa' },
  pendingDowngrade: null,
  pendingCancellation: null,
});

describe('UsageResource', () => {
  let usageResource: UsageResource;

  beforeEach(() => {
    vi.clearAllMocks();
    usageResource = new UsageResource(mockHttp);
  });

  describe('get', () => {
    it('faz GET em /v1/me/subscription', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      await usageResource.get();

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/me/subscription');
    });

    it('retorna plan com name e tier', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result.plan).toEqual({ name: 'Pro', tier: 'PRO' });
    });

    it('mapeia memories com projectedEndOfCycle em camelCase', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result.memories).toEqual({
        used: 150,
        limit: 10000,
        projectedEndOfCycle: 450,
        risk: 'LOW',
      });
    });

    it('mapeia requests com projectedEndOfCycle em camelCase', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result.requests).toEqual({
        used: 1200,
        limit: 36000,
        projectedEndOfCycle: 3600,
        risk: 'LOW',
      });
    });

    it('mapeia cycle com daysElapsed e daysTotal em camelCase', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result.cycle).toEqual({
        start: '2026-06-01T00:00:00Z',
        end: '2026-07-01T00:00:00Z',
        daysElapsed: 3,
        daysTotal: 30,
      });
    });

    it('inclui tokens quando presente na resposta', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(
        makeRawSubscriptionResponse({ withTokens: true }),
      );

      const result = await usageResource.get();

      expect(result.tokens).toEqual({
        inputTokens: 50000,
        outputTokens: 30000,
        processingInputTokens: 10000,
        processingOutputTokens: 5000,
        total: 95000,
        limit: 500000,
        projectedEndOfCycle: 285000,
        risk: 'LOW',
      });
    });

    it('tokens é undefined quando ausente na resposta', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result.tokens).toBeUndefined();
    });

    it('não inclui paymentMethod no retorno', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result).not.toHaveProperty('paymentMethod');
    });

    it('não inclui pendingDowngrade no retorno', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result).not.toHaveProperty('pendingDowngrade');
    });

    it('não inclui pendingCancellation no retorno', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(makeRawSubscriptionResponse());

      const result = await usageResource.get();

      expect(result).not.toHaveProperty('pendingCancellation');
    });

    it('retorna objeto compatível com interface Usage', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce(
        makeRawSubscriptionResponse({ withTokens: true }),
      );

      const result = await usageResource.get();

      const usage: Usage = result;
      expect(usage.plan.name).toBe('Pro');
      expect(usage.memories.used).toBe(150);
      expect(usage.requests.used).toBe(1200);
      expect(usage.cycle.daysElapsed).toBe(3);
    });
  });
});
