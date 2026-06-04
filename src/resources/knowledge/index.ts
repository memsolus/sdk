import type { HttpClient } from '../../http.js';
import type { PaginatedResult } from '../../types.js';
import type {
  Knowledge,
  ListKnowledgeInput,
  MergedKnowledge,
} from './types.js';

export class KnowledgeResource {
  constructor(private readonly http: HttpClient) {}

  async list(
    input?: ListKnowledgeInput,
  ): Promise<PaginatedResult<Knowledge> | MergedKnowledge> {
    return this.http.get<PaginatedResult<Knowledge> | MergedKnowledge>(
      '/v1/knowledge',
      (input ?? {}) as Record<string, unknown>,
    );
  }

  async get(input: { readonly id: string }): Promise<Knowledge> {
    return this.http.get<Knowledge>(`/v1/knowledge/${input.id}`);
  }
}
