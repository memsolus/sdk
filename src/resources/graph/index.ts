import type { HttpClient } from '../../http.js';
import type {
  Entity,
  GraphQueryInput,
  GraphQueryResult,
  GraphSearchInput,
  GraphTraverseInput,
  TraversalResult,
} from './types.js';

export class GraphResource {
  constructor(private readonly http: HttpClient) {}

  async search(input: GraphSearchInput): Promise<readonly Entity[]> {
    return this.http.get<readonly Entity[]>(
      '/v1/graph/search',
      input as unknown as Record<string, unknown>,
    );
  }

  async traverse(input: GraphTraverseInput): Promise<TraversalResult> {
    const { entityId, ...rest } = input;
    return this.http.get<TraversalResult>(
      `/v1/graph/traverse/${entityId}`,
      rest as unknown as Record<string, unknown>,
    );
  }

  async query(input: GraphQueryInput): Promise<GraphQueryResult> {
    return this.http.post<GraphQueryResult>('/v1/graph/query', input);
  }
}
