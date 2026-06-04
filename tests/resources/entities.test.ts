import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EntitiesResource } from '../../src/resources/entities/index.js';
import type { HttpClient } from '../../src/http.js';
import type { EntityItem } from '../../src/resources/entities/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeEntityItem = (overrides: Partial<EntityItem> = {}): EntityItem => ({
  userId: 'user_123',
  memoryCount: 10,
  lastActivityAt: '2024-01-15T12:00:00Z',
  ...overrides,
});

describe('EntitiesResource', () => {
  let entities: EntitiesResource;

  beforeEach(() => {
    vi.clearAllMocks();
    entities = new EntitiesResource(mockHttp);
  });

  describe('list', () => {
    it('faz GET em /v1/memories/entities', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce([makeEntityItem()]);

      await entities.list();

      expect(mockHttp.get).toHaveBeenCalledWith('/v1/memories/entities');
    });

    it('retorna array de EntityItem', async () => {
      const expected: EntityItem[] = [
        makeEntityItem({ userId: 'user_1', memoryCount: 5 }),
        makeEntityItem({ userId: 'user_2', memoryCount: 10 }),
      ];
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await entities.list();

      expect(result).toEqual(expected);
      expect(Array.isArray(result)).toBe(true);
    });

    it('retorna array vazio quando não há entidades', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce([]);

      const result = await entities.list();

      expect(result).toHaveLength(0);
    });

    it('EntityItem com agentId quando é um agente', async () => {
      const agentItem: EntityItem = {
        agentId: 'agent_ai_001',
        memoryCount: 25,
        lastActivityAt: '2024-01-15T12:00:00Z',
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce([agentItem]);

      const result = await entities.list();

      const first = result[0];
      expect(first?.agentId).toBe('agent_ai_001');
      expect(first?.userId).toBeUndefined();
    });

    it('cada EntityItem tem memoryCount como número', async () => {
      const items: EntityItem[] = [
        makeEntityItem({ memoryCount: 5 }),
        makeEntityItem({ memoryCount: 100 }),
      ];
      vi.mocked(mockHttp.get).mockResolvedValueOnce(items);

      const result = await entities.list();

      for (const item of result) {
        expect(typeof item.memoryCount).toBe('number');
      }
    });
  });
});
