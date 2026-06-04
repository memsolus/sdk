import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GraphResource } from '../../src/resources/graph/index.js';
import { EntityType } from '../../src/types.js';
import type { HttpClient } from '../../src/http.js';
import type {
  Entity,
  GraphQueryResult,
  TraversalResult,
} from '../../src/resources/graph/types.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

const makeEntity = (overrides: Partial<Entity> = {}): Entity => ({
  id: 'ent_123',
  name: 'Alice',
  type: EntityType.PERSON,
  ...overrides,
});

describe('GraphResource', () => {
  let graph: GraphResource;

  beforeEach(() => {
    vi.clearAllMocks();
    graph = new GraphResource(mockHttp);
  });

  describe('search', () => {
    it('faz GET em /v1/graph/search com query', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce([makeEntity()]);

      await graph.search({ query: 'Alice' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/search',
        expect.objectContaining({ query: 'Alice' }),
      );
    });

    it('passa type quando fornecido', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce([]);

      await graph.search({ query: 'Acme', type: EntityType.ORGANIZATION });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/search',
        expect.objectContaining({ type: EntityType.ORGANIZATION }),
      );
    });

    it('passa limit quando fornecido', async () => {
      vi.mocked(mockHttp.get).mockResolvedValueOnce([]);

      await graph.search({ query: 'test', limit: 5 });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/search',
        expect.objectContaining({ limit: 5 }),
      );
    });

    it('retorna array de Entity', async () => {
      const expected: Entity[] = [
        makeEntity({ id: 'ent_1', name: 'Alice' }),
        makeEntity({ id: 'ent_2', name: 'Bob' }),
      ];
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await graph.search({ query: 'test' });

      expect(result).toEqual(expected);
    });
  });

  describe('traverse', () => {
    it('faz GET em /v1/graph/traverse/:entityId', async () => {
      const mockResult: TraversalResult = {
        startEntity: makeEntity({ id: 'ent_start' }),
        paths: [],
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await graph.traverse({ entityId: 'ent_start' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/traverse/ent_start',
        expect.anything(),
      );
    });

    it('passa hops quando fornecido', async () => {
      const mockResult: TraversalResult = {
        startEntity: makeEntity(),
        paths: [],
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await graph.traverse({ entityId: 'ent_1', hops: 2 });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/traverse/ent_1',
        expect.objectContaining({ hops: 2 }),
      );
    });

    it('passa direction quando fornecida', async () => {
      const mockResult: TraversalResult = {
        startEntity: makeEntity(),
        paths: [],
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(mockResult);

      await graph.traverse({ entityId: 'ent_1', direction: 'outbound' });

      expect(mockHttp.get).toHaveBeenCalledWith(
        '/v1/graph/traverse/ent_1',
        expect.objectContaining({ direction: 'outbound' }),
      );
    });

    it('retorna TraversalResult com paths', async () => {
      const expected: TraversalResult = {
        startEntity: makeEntity({ id: 'ent_start' }),
        paths: [
          {
            entity: makeEntity({ id: 'ent_neighbor', name: 'Bob' }),
            relationship: 'KNOWS',
            depth: 1,
          },
        ],
      };
      vi.mocked(mockHttp.get).mockResolvedValueOnce(expected);

      const result = await graph.traverse({ entityId: 'ent_start', hops: 2 });

      expect(result).toEqual(expected);
    });
  });

  describe('query', () => {
    it('faz POST em /v1/graph/query com question', async () => {
      const mockResult: GraphQueryResult = {
        answer: 'Alice works at Acme Corp.',
        entitiesUsed: [makeEntity()],
        confidence: 0.9,
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockResult);

      await graph.query({ question: 'Where does Alice work?' });

      expect(mockHttp.post).toHaveBeenCalledWith('/v1/graph/query', {
        question: 'Where does Alice work?',
      });
    });

    it('retorna GraphQueryResult', async () => {
      const expected: GraphQueryResult = {
        answer: 'Alice works at Acme Corp.',
        entitiesUsed: [makeEntity({ name: 'Alice' }), makeEntity({ name: 'Acme' })],
        confidence: 0.87,
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(expected);

      const result = await graph.query({ question: 'Where does Alice work?' });

      expect(result).toEqual(expected);
    });

    it('retorna confidence como número', async () => {
      const mockResult: GraphQueryResult = {
        answer: 'Uncertain.',
        entitiesUsed: [],
        confidence: 0.42,
      };
      vi.mocked(mockHttp.post).mockResolvedValueOnce(mockResult);

      const result = await graph.query({ question: 'test?' });

      expect(typeof result.confidence).toBe('number');
      expect(result.confidence).toBe(0.42);
    });
  });
});
